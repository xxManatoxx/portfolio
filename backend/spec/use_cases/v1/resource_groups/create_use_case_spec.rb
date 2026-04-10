require "rails_helper"

RSpec.describe V1::ResourceGroups::CreateUseCase do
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

  describe "#call" do
    subject(:execute) { ActsAsTenant.with_tenant(project) { use_case.call } }

    let(:use_case) { described_class.new(member: membership, project: project, form: form) }

    context "正常系" do
      it "ResourceGroup を作成する" do
        expect { execute }.to change(ResourceGroup, :count).by(1)
      end

      it "ResourceEntry を作成する" do
        expect { execute }.to change(ResourceEntry, :count).by(1)
      end

      it "ActivityLog を記録する" do
        expect { execute }.to change(ActivityLog, :count).by(1)
      end

      it "ResourceGroup を返し resource_entries が preload されている" do
        result = execute
        expect(result).to be_a(ResourceGroup)
        expect(result.name).to eq "食料品"
        expect(result.resource_entries.size).to eq 1
        expect(result.association(:resource_entries)).to be_loaded
      end

      it "ActivityLog に正しい内容が記録される" do
        execute
        log = ActsAsTenant.with_tenant(project) do
          ActivityLog.find_by!(target_type: "ResourceGroup", action: "create")
        end
        expect(log).to have_attributes(actor_name: member.name, action: "create")
      end
    end

    context "viewer の場合" do
      let(:viewer_membership) { create(:project_membership, user: create(:user), project: project, role: "viewer") }
      let(:use_case) { described_class.new(member: viewer_membership, project: project, form: form) }

      it "Pundit::NotAuthorizedError が発生する" do
        expect { execute }.to raise_error(Pundit::NotAuthorizedError)
      end
    end

    context "ResourceEntry 保存で例外が発生した場合" do
      let(:invalid_form) do
        V1::ResourceGroupForm.new(
          name: "食料品",
          items: [
            {
              item_type: "allocation", value: 3000,
              category_id: "00000000-0000-0000-0000-000000000000",
              entry_date: Date.current.to_s, status: "planned"
            }
          ]
        )
      end
      let(:use_case) { described_class.new(member: membership, project: project, form: invalid_form) }

      it "ロールバックされ ResourceGroup も作成されない" do
        expect do
          execute
        rescue StandardError
          nil
        end.not_to change(ResourceGroup, :count)
      end

      it "ロールバックされ ActivityLog も作成されない" do
        expect do
          execute
        rescue StandardError
          nil
        end.not_to change(ActivityLog, :count)
      end
    end
  end
end
