# == Schema Information
#
# Table name: resource_groups
#
#  id         :uuid             not null, primary key
#  name       :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  project_id :uuid             not null
#
# Indexes
#
#  index_resource_groups_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
require "rails_helper"

RSpec.describe ResourceGroup, type: :model do
  include_context "project_setup"

  let(:resource_group) { create(:resource_group, project: project) }
  let(:category) { create(:category, project: project, item_type: "allocation") }

  describe "#total_value" do
    it "resource_entries の value 合計を返す" do
      ActsAsTenant.with_tenant(project) do
        create(:resource_entry, project: project, resource_group: resource_group, category: category, value: 1000)
        create(:resource_entry, project: project, resource_group: resource_group, category: category, value: 2000)

        expect(resource_group.total_value).to eq 3000
      end
    end
  end

  describe "#siblings_of" do
    it "指定した item 以外の同グループ resource_entries を返す" do
      ActsAsTenant.with_tenant(project) do
        item1 = create(:resource_entry, project: project, resource_group: resource_group, category: category)
        item2 = create(:resource_entry, project: project, resource_group: resource_group, category: category)

        expect(resource_group.siblings_of(item1)).to eq [item2]
      end
    end
  end
end
