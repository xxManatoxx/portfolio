# == Schema Information
#
# Table name: allocation_tags
#
#  id         :uuid             not null, primary key
#  color      :string
#  name       :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  project_id :uuid             not null
#
# Indexes
#
#  index_allocation_tags_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
class AllocationTag < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  has_many :resource_entries, dependent: :nullify

  validates :name, presence: true, length: { maximum: 50 }
end
