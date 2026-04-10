module V1
  class ResourceEntrySearchForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    PERMITTED_ATTRIBUTES = [
      :month, :category_id, :payment_method_id, :allocation_tag_id,
      :item_type, :status, :effective_date_before, :sort, :page, :per_page
    ].freeze

    attribute :month, :string
    attribute :category_id, :string
    attribute :payment_method_id, :string
    attribute :allocation_tag_id, :string
    attribute :item_type, :string
    attribute :status, :string
    attribute :effective_date_before, :string
    attribute :sort, :string
    attribute :page, :integer, default: 1
    attribute :per_page, :integer, default: 20

    validates :month, format: { with: /\A\d{4}-\d{2}\z/ }, allow_blank: true
    validates :item_type, inclusion: { in: ApiEnums::ITEM_TYPE }, allow_blank: true
    validates :status, inclusion: { in: ApiEnums::ITEM_STATUS }, allow_blank: true
    validates :sort, inclusion: { in: ApiEnums::ITEM_SORT }, allow_blank: true
    validates :effective_date_before, format: { with: /\A\d{4}-\d{2}-\d{2}\z/ }, allow_blank: true
    validates :page, numericality: { greater_than: 0, only_integer: true }
    validates :per_page, numericality: { greater_than: 0, less_than_or_equal_to: 100, only_integer: true }

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(*PERMITTED_ATTRIBUTES)
                  else
                    params
                  end
      super(permitted)
    end

    def to_finder_params
      attributes.symbolize_keys
                .except(:page, :per_page)
                .compact_blank
    end
  end
end
