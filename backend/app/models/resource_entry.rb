# == Schema Information
#
# Table name: resource_entries
#
#  id                  :uuid             not null, primary key
#  cancelled_at        :datetime
#  effective_date      :date             not null
#  entry_date          :date             not null
#  estimated_value     :integer
#  memo                :text
#  name                :string           not null
#  item_type :string           not null
#  status              :string           default(NULL), not null
#  value               :integer          not null
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  allocation_tag_id   :uuid
#  category_id         :uuid
#  member_id           :uuid
#  payment_method_id   :uuid
#  project_id          :uuid             not null
#  resource_group_id   :uuid             not null
#
# Indexes
#
#  idx_on_project_id_status_effective_date_07b073afdc       (project_id,status,effective_date)
#  index_resource_entries_on_allocation_tag_id              (allocation_tag_id)
#  index_resource_entries_on_category_id                    (category_id)
#  index_resource_entries_on_member_id                      (member_id)
#  index_resource_entries_on_payment_method_id              (payment_method_id)
#  index_resource_entries_on_project_id                     (project_id)
#  index_resource_entries_on_project_id_and_effective_date  (project_id,effective_date)
#  index_resource_entries_on_resource_group_id              (resource_group_id)
#
# Foreign Keys
#
#  fk_rails_...  (allocation_tag_id => allocation_tags.id) ON DELETE => nullify
#  fk_rails_...  (category_id => categories.id) ON DELETE => restrict
#  fk_rails_...  (member_id => members.id) ON DELETE => nullify
#  fk_rails_...  (payment_method_id => payment_methods.id) ON DELETE => restrict
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#  fk_rails_...  (resource_group_id => resource_groups.id) ON DELETE => cascade
#
class ResourceEntry < ApplicationRecord
  acts_as_tenant :project

  belongs_to :project
  belongs_to :resource_group, foreign_key: :item_group_id, inverse_of: :resource_entries
  belongs_to :category, optional: true
  belongs_to :payment_method, optional: true
  belongs_to :member, optional: true
  belongs_to :allocation_tag, optional: true

  # DB格納値は文字列（enum 値は ApiEnums から導出）
  enum :item_type, ApiEnums::ITEM_TYPE_ENUM, prefix: :for
  enum :status, ApiEnums::ITEM_STATUS_ENUM, prefix: :for

  # --- Scopes ---
  scope :active, -> { where(cancelled_at: nil) }
  scope :for_period, ->(range) { where(effective_date: range) }
  scope :by_type, ->(type) { where(item_type: type) }

  # --- 集計メソッド ---

  # 指定スコープ内のValue合計
  def self.sum_value
    sum(:value)
  end

  # Supply合計 - Allocation合計（リソース収支差引）
  def self.net_value
    by_type("supply").sum_value - by_type("allocation").sum_value
  end

  # DB 制約相当のバリデーションのみ
  validates :name, presence: true
  validates :value, presence: true, numericality: { greater_than: 0, only_integer: true }
  validates :entry_date, presence: true
  validates :effective_date, presence: true
  validates :status, presence: true
  validates :item_type, presence: true

  # payment_method から effective_date を計算してセットする
  def set_effective_date!
    self.effective_date = if payment_method.present?
                            payment_method.calculate_effective_date(entry_date)
                          else
                            entry_date
                          end
    self
  end
end
