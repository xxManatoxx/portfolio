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
FactoryBot.define do
  factory :category do
    association :project
    name { Faker::Commerce.department }
    item_type { "allocation" }
    archived_at { nil }
  end
end
