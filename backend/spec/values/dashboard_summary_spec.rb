require "rails_helper"

RSpec.describe DashboardSummary do
  subject(:summary) { described_class.new(**attributes) }

  let(:current_month_outlook) { Outlook.new(supply: 300_000, allocation: 100_000) }
  let(:next_month_outlook) { Outlook.new(supply: 250_000, allocation: 80_000) }
  let(:current_month_flow) { MonthlyFlow.new(supply: 300_000, allocation: 100_000) }
  let(:category_allocations) do
    [CategoryOutflowSummary.new(category_id: "abc", category_name: "Consumables Outflow", total_value: 50_000)]
  end

  let(:attributes) do
    {
      current_month_outlook: current_month_outlook,
      next_month_outlook: next_month_outlook,
      current_month_balance_outlook: 200_000,
      balance_outlook_through_next_month: 370_000,
      yearly_outlook: 500_000,
      current_month_flow: current_month_flow,
      pending_check_count: 3,
      category_allocations: category_allocations
    }
  end

  describe "#initialize" do
    it "全属性が正しく設定される" do
      expect(summary).to have_attributes(
        current_month_balance_outlook: 200_000,
        balance_outlook_through_next_month: 370_000,
        yearly_outlook: 500_000,
        pending_check_count: 3
      )
      expect(summary.current_month_outlook).to eq current_month_outlook
      expect(summary.next_month_outlook).to eq next_month_outlook
      expect(summary.current_month_flow).to eq current_month_flow
      expect(summary.category_allocations).to eq category_allocations
    end
  end

  describe "不変性" do
    it "freeze されている" do
      expect(summary).to be_frozen
    end
  end
end
