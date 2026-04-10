# == Schema Information
#
# Table name: service_agreements
#
#  id                       :uuid             not null, primary key
#  base_unit_rate           :integer          not null
#  closing_day              :integer          not null
#  fixed_overhead_allowance :integer          default(0), not null
#  overhead_allowance_unit  :string           default("daily"), not null
#  settlement_day           :integer          not null
#  settlement_offset_months :integer          default(1), not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  member_id                :uuid             not null
#  project_id               :uuid             not null
#
# Indexes
#
#  index_service_agreements_on_member_id   (member_id) UNIQUE
#  index_service_agreements_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (member_id => members.id) ON DELETE => cascade
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
class ServiceAgreement < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  belongs_to :member

  validates :base_unit_rate, presence: true, numericality: { greater_than_or_equal_to: 1, only_integer: true }
  validates :fixed_overhead_allowance, numericality: { greater_than_or_equal_to: 0, only_integer: true },
                                       allow_nil: true
  validates :overhead_allowance_unit, inclusion: { in: ApiEnums::OPERATIONAL_OVERHEAD_UNIT }, allow_nil: true
  validates :closing_day, presence: true, numericality: { in: 1..31, only_integer: true }
  validates :settlement_day, presence: true, numericality: { in: 1..31, only_integer: true }
  validates :settlement_offset_months, presence: true, numericality: { in: 0..2, only_integer: true }
end
