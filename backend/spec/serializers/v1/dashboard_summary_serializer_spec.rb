require "rails_helper"

RSpec.describe V1::DashboardSummarySerializer do
  describe "#serializable_hash" do
    subject(:result) { described_class.new(summary).serializable_hash.deep_symbolize_keys }

    let(:summary) do
      DashboardSummary.new(
        current_month_outlook: Outlook.new(supply: 300_000, allocation: 200_000),
        next_month_outlook: Outlook.new(supply: 280_000, allocation: 180_000),
        current_month_balance_outlook: 100_000,
        balance_outlook_through_next_month: 200_000,
        yearly_outlook: 1_200_000,
        current_month_flow: MonthlyFlow.new(supply: 300_000, allocation: 200_000),
        pending_check_count: 3,
        category_allocations: [
          CategoryOutflowSummary.new(category_id: "cat-1", category_name: "Consumables Outflow", total_value: 50_000),
          CategoryOutflowSummary.new(category_id: "cat-2", category_name: "交通費", total_value: 20_000)
        ]
      )
    end

    it "category_allocations を CategoryOutflowSummarySerializer 経由で返す" do
      expect(result[:category_allocations]).to contain_exactly(
        { category_id: "cat-1", category_name: "Consumables Outflow", total_value: 50_000 },
        { category_id: "cat-2", category_name: "交通費", total_value: 20_000 }
      )
    end
  end
end
