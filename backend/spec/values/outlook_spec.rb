require "rails_helper"

RSpec.describe Outlook do
  subject(:outlook) { described_class.new(supply: 300_000, allocation: 125_000) }

  describe "#initialize" do
    it "supply / allocation が正しく設定される" do
      expect(outlook).to have_attributes(supply: 300_000, allocation: 125_000)
    end
  end

  describe "#balance" do
    it "supply - allocation を返す" do
      expect(outlook.balance).to eq 175_000
    end
  end

  describe "不変性" do
    it "freeze されている" do
      expect(outlook).to be_frozen
    end
  end
end
