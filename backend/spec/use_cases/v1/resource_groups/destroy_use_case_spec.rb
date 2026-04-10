require "rails_helper"

RSpec.describe V1::ResourceGroups::DestroyUseCase do
  include_context "project_setup"

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:resource_group) do
    ActsAsTenant.with_tenant(project) { create(:resource_group, project: project) }
  end
  let!(:resource_entry) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_entry, project: project, resource_group: resource_group, category: category)
    end
  end

  describe "#call" do
    subject(:execute) { ActsAsTenant.with_tenant(project) { use_case.call } }

    let(:use_case) { described_class.new(member: membership, project: project, group_id: resource_group.id) }

    context "正常系" do
      it "ResourceGroup を削除する" do
        expect { execute }.to change(ResourceGroup, :count).by(-1)
      end

      it "ResourceEntry も cascade 削除する" do
        expect { execute }.to change(ResourceEntry, :count).by(-1)
      end

      it "ActivityLog を記録する" do
        expect { execute }.to change(ActivityLog, :count).by(1)
      end

      it "ActivityLog に action=delete が記録される" do
        execute
        log = ActsAsTenant.with_tenant(project) do
          ActivityLog.find_by!(target_type: "ResourceGroup", action: "delete")
        end
        expect(log).to have_attributes(action: "delete", actor_name: member.name)
      end
    end

    context "editor の場合" do
      let(:editor_membership) { create(:project_membership, user: create(:user), project: project, role: "editor") }
      let(:use_case) { described_class.new(member: editor_membership, project: project, group_id: resource_group.id) }

      it "Pundit::NotAuthorizedError が発生する" do
        expect { execute }.to raise_error(Pundit::NotAuthorizedError)
      end
    end
  end
end
