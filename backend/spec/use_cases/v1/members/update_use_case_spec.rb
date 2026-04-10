require "rails_helper"

RSpec.describe V1::Members::UpdateUseCase do
  include_context "project_setup"

  let(:target_member) { create(:member, project: project, name: "旧名前", role: "viewer") }

  let(:form) do
    V1::UpdateMemberForm.new(name: "新名前", role: "editor")
  end

  before { target_member }

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(
          member: membership,
          project: project,
          form: form,
          member_id: target_member.id
        ).call
      end
    end

    context "正常系" do
      it "Member の件数は変わらない" do
        expect { result }.not_to change(Member, :count)
      end

      it "ActivityLog を 1 件記録する" do
        expect { result }.to change(ActivityLog, :count).by(1)
      end

      it "対象 Member の属性が更新される" do
        updated = result
        expect(updated.name).to eq "新名前"
        expect(updated.role).to eq "editor"
      end

      it "ActivityLog に action=update、target_type=Member が記録される" do
        result
        log = ActivityLog.find_by!(target_type: "Member", action: "update")
        expect(log.actor_name).to eq member.name
        expect(log.summary).to include("新名前")
      end

      it "service_agreement が preload された Member を返す" do
        expect(result).to be_a(Member)
        expect(result.association(:service_agreement)).to be_loaded
      end
    end
  end

  describe "認可" do
    context "editor の場合" do
      let(:editor_user) { create(:user) }
      let(:editor_membership) { create(:project_membership, user: editor_user, project: project, role: "editor") }

      it "Pundit::NotAuthorizedError が発生する" do
        use_case = described_class.new(
          member: editor_membership,
          project: project,
          form: form,
          member_id: target_member.id
        )
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end

    context "viewer の場合" do
      let(:viewer_user) { create(:user) }
      let(:viewer_membership) { create(:project_membership, user: viewer_user, project: project, role: "viewer") }

      it "Pundit::NotAuthorizedError が発生する" do
        use_case = described_class.new(
          member: viewer_membership,
          project: project,
          form: form,
          member_id: target_member.id
        )
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end
  end
end
