module V1
  class DashboardSummarySerializer
    include Alba::Resource

    attributes :current_month_balance_outlook,
               :balance_outlook_through_next_month,
               :yearly_outlook,
               :pending_check_count

    attribute :current_month_outlook do |result|
      result.current_month_outlook.balance
    end

    attribute :next_month_outlook do |result|
      result.next_month_outlook.balance
    end

    attribute :current_month_supply do |result|
      result.current_month_flow.supply
    end

    attribute :current_month_allocation do |result|
      result.current_month_flow.allocation
    end

    attribute :current_month_balance do |result|
      result.current_month_flow.balance
    end

    many :category_allocations, resource: V1::CategoryOutflowSummarySerializer
  end
end
