require "rails_helper"

RSpec.describe V1::ResourceGroups::ShowUseCase do
  include_context "project_setup"

  let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }
  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:resource_group) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_group, project: project)
    end
  end
  let!(:resource_entry) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_entry, project: project, resource_group: resource_group, category: category)
    end
  end

  describe "#call" do
    subject(:use_case) do
      described_class.new(member: membership, project: project, group_id: resource_group.id)
    end

    it "viewer 以上で ResourceGroup を返し、resource_entries が preload されていること" do
      ActsAsTenant.with_tenant(project) do
        result = use_case.call
        expect(result).to eq resource_group
        expect(result.association(:resource_entries)).to be_loaded
        expect(result.resource_entries.first.association(:category)).to be_loaded
      end
    end
  end
end
