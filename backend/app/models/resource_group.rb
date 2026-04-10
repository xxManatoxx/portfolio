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
class ResourceGroup < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  has_many :resource_entries, foreign_key: :item_group_id, inverse_of: :resource_group, dependent: :destroy

  validates :name, presence: true, length: { maximum: 100 }

  def total_value
    resource_entries.sum(:value)
  end

  def siblings_of(entry)
    resource_entries.where.not(id: entry.id)
  end
end
