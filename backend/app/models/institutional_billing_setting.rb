# == Schema Information
#
# Table name: institutional_billing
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
#  index_institutional_billing_on_payment_method_id  (payment_method_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (payment_method_id => payment_methods.id) ON DELETE => cascade
#
class InstitutionalBillingSetting < ApplicationRecord
  belongs_to :payment_method

  validates :closing_day, presence: true, numericality: { only_integer: true, in: 1..31 }
  validates :settlement_day, presence: true, numericality: { only_integer: true, in: 1..31 }
  validates :settlement_offset_months, presence: true, numericality: { only_integer: true, in: 0..2 }

  # 計上日から法人決済（Institutional Billing）の自動決済日（Effective Date）を計算する
  def calculate_effective_date(entry_date)
    billing_month_offset = entry_date.day > closing_day ? 1 : 0
    total_offset = billing_month_offset + settlement_offset_months

    effective_date = entry_date.beginning_of_month.advance(months: total_offset)
    safe_day = [settlement_day, effective_date.end_of_month.day].min
    effective_date.change(day: safe_day)
  end
end
