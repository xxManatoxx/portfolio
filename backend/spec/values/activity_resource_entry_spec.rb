require "rails_helper"

RSpec.describe ActivityResourceEntry do
  subject(:resource_entry) { described_class.new(**attributes) }

  let(:attributes) do
    {
      actor_name: "テストユーザー",
      action: "create",
      target_type: "ResourceGroup",
      target_id: "550e8400-e29b-41d4-a716-446655440000",
      summary: "Consumables Outflow を登録しました"
    }
  end

  describe "#initialize" do
    it "全属性が正しく設定される" do
      expect(resource_entry).to have_attributes(
        actor_name: "テストユーザー",
        action: "create",
        target_type: "ResourceGroup",
        target_id: "550e8400-e29b-41d4-a716-446655440000",
        summary: "Consumables Outflow を登録しました"
      )
    end
  end

  describe "不変性" do
    it "freeze されている" do
      expect(resource_entry).to be_frozen
    end
  end
end
