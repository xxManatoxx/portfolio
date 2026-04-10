# == Schema Information
#
# Table name: projects
#
#  id         :uuid             not null, primary key
#  name       :string           not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
class Project < ApplicationRecord
  has_many :project_memberships, dependent: :destroy
  has_many :members, dependent: :destroy
  has_many :categories, dependent: :destroy
  has_many :payment_methods, dependent: :destroy
  has_many :allocation_tags, dependent: :destroy
  has_many :resource_groups, dependent: :destroy
  has_many :resource_entries, dependent: :destroy
  has_many :service_agreements, dependent: :destroy
  has_many :activity_logs, dependent: :destroy

  validates :name, presence: true, length: { maximum: 50 }
end
