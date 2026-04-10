# == Schema Information
#
# Table name: members
#
#  id         :uuid             not null, primary key
#  name       :string           not null
#  role       :string           default("admin"), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  project_id :uuid             not null
#  user_id    :uuid
#
# Indexes
#
#  index_members_on_project_id  (project_id)
#  index_members_on_user_id     (user_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#  fk_rails_...  (user_id => users.id) ON DELETE => nullify
#
FactoryBot.define do
  factory :member do
    association :project
    name { Faker::Name.name }
    user { nil }
  end
end
