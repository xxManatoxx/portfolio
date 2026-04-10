require "rails_helper"

RSpec.describe V1::CategoryOutflowSummarySerializer do
  describe "#serializable_hash" do
    subject(:result) { described_class.new(category_allocation).serializable_hash.deep_symbolize_keys }

    let(:category_allocation) do
      CategoryOutflowSummary.new(
        category_id: "cat-123",
        category_name: "Consumables Outflow",
        total_value: 45_000
      )
    end

    it "category_id, category_name, total_value を返す" do
      expect(result).to eq(
        category_id: "cat-123",
        category_name: "Consumables Outflow",
        total_value: 45_000
      )
    end
  end
end
