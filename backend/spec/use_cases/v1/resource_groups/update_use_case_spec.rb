require "rails_helper"

RSpec.describe V1::ResourceGroups::UpdateUseCase do
  include_context "project_setup"

  let(:category) { create(:category, project: project, item_type: "allocation") }

  let(:form) do
    V1::ResourceGroupForm.new(
      name: "食料品",
      items: [
        {
          item_type: "allocation", value: 3000, category_id: category.id,
          entry_date: Date.current.to_s, status: "planned"
        }
      ]
    )
  end

  let(:existing_group) do
    ActsAsTenant.with_tenant(project) do
      V1::ResourceGroups::CreateUseCase.new(member: membership, project: project, form: form).call
    end
  end

  describe "#call" do
    subject(:execute) { ActsAsTenant.with_tenant(project) { use_case.call } }

    let(:use_case) do
      described_class.new(
        member: membership, project: project, form: form, group_id: existing_group.id
      )
    end

    context "正常系" do
      it "ResourceGroup 件数は変わらない" do
        existing_group
        expect { execute }.not_to change(ResourceGroup, :count)
      end

      it "ActivityLog に action=update が記録される" do
        existing_group
        execute
        log = ActsAsTenant.with_tenant(project) do
          ActivityLog.find_by!(target_type: "ResourceGroup", action: "update")
        end
        expect(log.action).to eq "update"
      end
    end

    context "viewer の場合" do
      let(:viewer_membership) { create(:project_membership, user: create(:user), project: project, role: "viewer") }
      let(:use_case) do
        described_class.new(
          member: viewer_membership, project: project, form: form, group_id: existing_group.id
        )
      end

      it "Pundit::NotAuthorizedError が発生する" do
        expect { execute }.to raise_error(Pundit::NotAuthorizedError)
      end
    end

    context "ResourceEntry 保存で例外が発生した場合" do
      let(:invalid_form) do
        V1::ResourceGroupForm.new(
          name: "更新後",
          items: [
            {
              item_type: "allocation", value: 3000,
              category_id: "00000000-0000-0000-0000-000000000000",
              entry_date: Date.current.to_s, status: "planned"
            }
          ]
        )
      end
      let(:use_case) do
        described_class.new(
          member: membership, project: project, form: invalid_form, group_id: existing_group.id
        )
      end

      it "ロールバックされ ResourceGroup の name も変わらない" do
        original_name = existing_group.name
        expect { execute }.to raise_error(ActiveRecord::InvalidForeignKey)
        expect(existing_group.reload.name).to eq original_name
      end
    end
  end
end
