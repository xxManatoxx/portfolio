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
FactoryBot.define do
  factory :service_agreement do
    association :project
    association :member
    base_unit_rate { 1028 }
    fixed_overhead_allowance { 500 }
    overhead_allowance_unit { "daily" }
    closing_day { 15 }
    settlement_day { 25 }
    settlement_offset_months { 1 }
  end
end
