require "rails_helper"

RSpec.describe V1::UserSettingsForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) { { theme: "starfield" } }
  let(:params) { base_params }

  describe "#valid?" do
    context "有効なパラメータの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "theme が aurora の場合" do
      let(:params) { base_params.merge(theme: "aurora") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "theme が sakura の場合" do
      let(:params) { base_params.merge(theme: "sakura") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "theme が nil の場合" do
      let(:params) { base_params.merge(theme: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:theme, :blank)).to be_present
      end
    end

    context "theme が空文字の場合" do
      let(:params) { base_params.merge(theme: "") }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:theme, :blank)).to be_present
      end
    end

    context "theme が不正な値の場合" do
      let(:params) { base_params.merge(theme: "dark_mode") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:theme, :inclusion)).to be_present
      end
    end
  end
end
