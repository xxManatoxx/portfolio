class MonthlyFlow
  attr_reader :supply, :allocation

  def initialize(supply:, allocation:)
    @supply = supply
    @allocation = allocation
    freeze
  end

  def balance
    supply - allocation
  end
end
