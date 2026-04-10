module V1
  class ResourceEntryForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    PERMITTED_ATTRIBUTES = [
      :item_type, :value, :category_id, :entry_date,
      :payment_method_id, :status, :allocation_tag_id, :member_id, :memo
    ].freeze

    attribute :item_type, :string
    attribute :value, :integer
    attribute :category_id, :string
    attribute :entry_date, :date
    attribute :payment_method_id, :string
    attribute :status, :string, default: "planned"
    attribute :allocation_tag_id, :string
    attribute :member_id, :string
    attribute :memo, :string

    validates :item_type, presence: true, inclusion: { in: ApiEnums::ITEM_TYPE }
    validates :value, presence: true, numericality: { greater_than: 0, only_integer: true }
    validates :category_id, length: { maximum: 36 }, allow_blank: true
    validates :entry_date, presence: true
    validates :status, presence: true, inclusion: { in: ApiEnums::ITEM_STATUS }
    validates :memo, length: { maximum: 500 }, allow_blank: true

    def initialize(params = {})
      super
      # 空文字を nil に正規化（Service での .presence 呼び出しを不要にする）
      self.category_id = category_id.presence
      self.payment_method_id = payment_method_id.presence
      self.allocation_tag_id = allocation_tag_id.presence
      self.member_id = member_id.presence
      self.memo = memo.presence
    end
  end
end
