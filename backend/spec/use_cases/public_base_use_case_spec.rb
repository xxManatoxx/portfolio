require "rails_helper"

RSpec.describe PublicBaseUseCase do
  describe "#initialize" do
    it "引数なしで初期化できること" do
      use_case = described_class.new

      expect(use_case).to be_a described_class
    end
  end

  describe "#call" do
    let(:use_case_class) do
      Class.new(described_class) do
        private

        def execute
          :public_result
        end
      end
    end

    it "execute の結果を返すこと" do
      use_case = use_case_class.new

      expect(use_case.call).to eq :public_result
    end
  end
end
