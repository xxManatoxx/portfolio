require "rails_helper"

RSpec.describe V1::AuthResult do
  describe "#initialize" do
    subject(:result) { described_class.new(status: "created", user: user) }

    let(:user) { build(:user) }

    it "全属性が正しく設定される" do
      expect(result).to have_attributes(status: "created", user: user)
    end
  end

  describe "user 省略時" do
    subject(:result) { described_class.new(status: "new_user") }

    it "user が nil になる" do
      expect(result.user).to be_nil
    end
  end

  describe "不変性" do
    subject(:result) { described_class.new(status: "exist") }

    it "freeze されている" do
      expect(result).to be_frozen
    end
  end
end
