require "rails_helper"

RSpec.describe V1::AuthResultSerializer do
  describe "#serializable_hash" do
    subject(:result) { described_class.new(auth_result).serializable_hash.deep_symbolize_keys }

    let(:auth_result) { V1::AuthResult.new(status: "exist") }

    it "status を返す" do
      expect(result).to eq(status: "exist")
    end
  end
end
