module V1
  class ServiceAgreementForm
    include ActiveModel::Model
    include ActiveModel::Attributes

    PERMITTED_ATTRIBUTES = [
      :base_unit_rate, :fixed_overhead_allowance, :overhead_allowance_unit,
      :closing_day, :settlement_day, :settlement_offset_months
    ].freeze

    attribute :base_unit_rate, :integer
    attribute :fixed_overhead_allowance, :integer
    attribute :overhead_allowance_unit, :string
    attribute :closing_day, :integer
    attribute :settlement_day, :integer
    attribute :settlement_offset_months, :integer

    validates :base_unit_rate, presence: true, numericality: { greater_than_or_equal_to: 1, only_integer: true }
    validates :fixed_overhead_allowance, numericality: { greater_than_or_equal_to: 0, only_integer: true },
                                         allow_nil: true
    validates :overhead_allowance_unit, inclusion: { in: ApiEnums::OPERATIONAL_OVERHEAD_UNIT }, allow_nil: true
    validates :closing_day, presence: true, numericality: { in: 1..31, only_integer: true }
    validates :settlement_day, presence: true, numericality: { in: 1..31, only_integer: true }
    validates :settlement_offset_months, presence: true, numericality: { in: 0..2, only_integer: true }

    def initialize(params = {})
      permitted = if params.respond_to?(:permit)
                    params.permit(*PERMITTED_ATTRIBUTES)
                  else
                    params
                  end
      super(permitted.slice(*PERMITTED_ATTRIBUTES.map(&:to_s), *PERMITTED_ATTRIBUTES))
    end

    def to_attributes
      {
        base_unit_rate: base_unit_rate,
        fixed_overhead_allowance: fixed_overhead_allowance,
        overhead_allowance_unit: overhead_allowance_unit,
        closing_day: closing_day,
        settlement_day: settlement_day,
        settlement_offset_months: settlement_offset_months
      }.compact
    end
  end
end
