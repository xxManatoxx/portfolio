# == Schema Information
#
# Table name: activity_logs
#
#  id          :uuid             not null, primary key
#  action      :string           not null
#  actor_name  :string           not null
#  summary     :text
#  target_type :string           not null
#  created_at  :datetime         not null
#  project_id  :uuid             not null
#  target_id   :uuid             not null
#
# Indexes
#
#  index_activity_logs_on_project_id                 (project_id)
#  index_activity_logs_on_project_id_and_created_at  (project_id,created_at)
#  index_activity_logs_on_target_type_and_target_id  (target_type,target_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id)
#
class ActivityLog < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project

  validates :actor_name, presence: true
  validates :action, presence: true, inclusion: { in: ApiEnums::ACTIVITY_LOG_ACTION }
  validates :target_type, presence: true
  validates :target_id, presence: true

  self.ignored_columns += [:updated_at]
end
