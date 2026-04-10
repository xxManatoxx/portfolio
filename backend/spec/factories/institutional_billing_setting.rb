# == Schema Information
#
# Table name: institutional_billing_setting
#
#  id                       :uuid             not null, primary key
#  closing_day              :integer          not null
#  settlement_day           :integer          not null
#  settlement_offset_months :integer          default(1), not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  payment_method_id        :uuid             not null
#
# Indexes
#
#  index_institutional_billing_setting_on_payment_method_id  (payment_method_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (payment_method_id => payment_methods.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :institutional_billing_setting do
    association :payment_method
    closing_day { 25 }
    settlement_day { 27 }
    settlement_offset_months { 1 }
  end
end
