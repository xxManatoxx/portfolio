require "rails_helper"

RSpec.describe V1::ProjectForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) { { name: "マイProject Dashboard" } }
  let(:params) { base_params }

  describe "#valid?" do
    context "有効なパラメータの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "name が nil の場合" do
      let(:params) { base_params.merge(name: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:name, :blank)).to be_present
      end
    end

    context "name が空文字の場合" do
      let(:params) { base_params.merge(name: "") }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:name, :blank)).to be_present
      end
    end

    context "name が 50 文字の場合" do
      let(:params) { base_params.merge(name: "a" * 50) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "name が 51 文字の場合" do
      let(:params) { base_params.merge(name: "a" * 51) }

      it "too_long エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:name, :too_long)).to be_present
      end
    end
  end
end
