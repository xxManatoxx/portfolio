require "rails_helper"

RSpec.describe V1::Members::CreateUseCase do
  include_context "project_setup"

  let(:form) do
    V1::CreateMemberForm.new(name: "田中太郎", role: "editor")
  end

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(member: membership, project: project, form: form).call
      end
    end

    context "正常系" do
      it "Member を 1 件作成する" do
        expect { result }.to change(Member, :count).by(1)
      end

      it "ActivityLog を 1 件記録する" do
        expect { result }.to change(ActivityLog, :count).by(1)
      end

      it "作成された Member の属性が正しい" do
        created_member = result
        expect(created_member).to be_a(Member)
        expect(created_member.name).to eq "田中太郎"
        expect(created_member.role).to eq "editor"
      end

      it "ActivityLog に action=create、target_type=Member が記録される" do
        result
        log = ActivityLog.find_by!(target_type: "Member", action: "create")
        expect(log.actor_name).to eq member.name
        expect(log.summary).to include("田中太郎")
      end
    end
  end

  describe "認可" do
    context "editor の場合" do
      let(:editor_user) { create(:user) }
      let(:editor_membership) { create(:project_membership, user: editor_user, project: project, role: "editor") }

      it "Pundit::NotAuthorizedError が発生する" do
        use_case = described_class.new(member: editor_membership, project: project, form: form)
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end

    context "viewer の場合" do
      let(:viewer_user) { create(:user) }
      let(:viewer_membership) { create(:project_membership, user: viewer_user, project: project, role: "viewer") }

      it "Pundit::NotAuthorizedError が発生する" do
        use_case = described_class.new(member: viewer_membership, project: project, form: form)
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end
  end
end
