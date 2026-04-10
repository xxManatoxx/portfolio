# == Schema Information
#
# Table name: project_memberships
#
#  id         :uuid             not null, primary key
#  role       :string           default("admin"), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  project_id :uuid             not null
#  user_id    :uuid             not null
#
# Indexes
#
#  index_project_memberships_on_project_id              (project_id)
#  index_project_memberships_on_user_id                 (user_id)
#  index_project_memberships_on_user_id_and_project_id  (user_id,project_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#  fk_rails_...  (user_id => users.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :project_membership do
    association :user
    association :project
    role { "admin" }
  end
end
