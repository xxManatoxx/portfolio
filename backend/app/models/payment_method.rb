# == Schema Information
#
# Table name: payment_methods
#
#  id          :uuid             not null, primary key
#  archived_at :datetime
#  method_type :string           not null
#  name        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  project_id  :uuid             not null
#
# Indexes
#
#  index_payment_methods_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
class PaymentMethod < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  has_one :institutional_billing, class_name: "InstitutionalBillingSetting", dependent: :destroy
  has_many :resource_entries, dependent: :restrict_with_error

  # DB格納値は文字列（enum 値は ApiEnums から導出）
  enum :method_type, ApiEnums::METHOD_TYPE_ENUM

  validates :name, presence: true
  validates :method_type, presence: true

  scope :active, -> { where(archived_at: nil) }

  # 計上日から自動決済日（effective_date）を計算する
  def calculate_effective_date(entry_date)
    return entry_date unless institutional_billing

    institutional_billing.calculate_effective_date(entry_date)
  end
end
