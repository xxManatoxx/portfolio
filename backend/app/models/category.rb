# == Schema Information
#
# Table name: categories
#
#  id                  :uuid             not null, primary key
#  archived_at         :datetime
#  icon                :string
#  name                :string           not null
#  item_type :string           not null
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  project_id          :uuid             not null
#
# Indexes
#
#  index_categories_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
class Category < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  has_many :resource_entries, dependent: :restrict_with_error

  # DB格納値は文字列（enum 値は ApiEnums から導出）
  enum :item_type, ApiEnums::ITEM_TYPE_ENUM, prefix: :for

  validates :name, presence: true, length: { maximum: 100 }
  validates :item_type, presence: true

  scope :active, -> { where(archived_at: nil) }
end
