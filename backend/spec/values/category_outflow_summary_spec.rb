require "rails_helper"

RSpec.describe CategoryOutflowSummary do
  subject(:summary) { described_class.new(**attributes) }

  let(:attributes) do
    { category_id: "abc-123", category_name: "Consumables Outflow", total_value: 45_000 }
  end

  describe "#initialize" do
    it "全属性が正しく設定される" do
      expect(summary).to have_attributes(
        category_id: "abc-123", category_name: "Consumables Outflow", total_value: 45_000
      )
    end
  end

  describe "不変性" do
    it "freeze されている" do
      expect(summary).to be_frozen
    end
  end
end
