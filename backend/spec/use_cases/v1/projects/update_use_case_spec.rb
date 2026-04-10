require "rails_helper"

RSpec.describe V1::Projects::UpdateUseCase do
  include_context "project_setup"

  let(:project) { create(:project, name: "旧Resource Plan Name") }

  let(:form) do
    V1::ProjectForm.new(name: "新Resource Plan Name")
  end

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(member: membership, project: project, form: form).call
      end
    end

    context "正常系" do
      it "Project の件数は変わらない" do
        expect { result }.not_to change(Project, :count)
      end

      it "ActivityLog を 1 件記録する" do
        expect { result }.to change(ActivityLog, :count).by(1)
      end

      it "Project の name が更新される" do
        updated = result
        expect(updated.name).to eq "新Resource Plan Name"
      end

      it "ActivityLog に action=update、target_type=Project が記録される" do
        result
        log = ActivityLog.find_by!(target_type: "Project", action: "update")
        expect(log.actor_name).to eq member.name
        expect(log.summary).to include("新Resource Plan Name")
      end
    end
  end

  describe "認可" do
    context "editor の場合" do
      let(:editor_user) { create(:user) }
      let(:editor_membership) { create(:project_membership, user: editor_user, project: project, role: "editor") }
      let!(:editor_member) { create(:member, project: project, user: editor_user) }

      it "正常にアクセスできる" do
        ActsAsTenant.with_tenant(project) do
          result = described_class.new(member: editor_membership, project: project, form: form).call
          expect(result.name).to eq "新Resource Plan Name"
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
