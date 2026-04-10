require "rails_helper"

RSpec.describe V1::CreateMemberForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) { { name: "太郎" } }
  let(:params) { base_params }

  describe "#initialize" do
    context "role が未指定の場合" do
      it "admin がデフォルト値として設定される" do
        expect(form.role).to eq "admin"
      end
    end

    context "role が空文字の場合" do
      let(:params) { base_params.merge(role: "") }

      it "admin がデフォルト値として設定される" do
        expect(form.role).to eq "admin"
      end
    end

    context "email が空文字の場合" do
      let(:params) { base_params.merge(email: "") }

      it "nil に正規化される" do
        expect(form.email).to be_nil
      end
    end
  end

  describe "#valid?" do
    context "有効なパラメータの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "name, role, email すべて指定した場合" do
      let(:params) { base_params.merge(role: "editor", email: "test@example.com") }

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

    context "role が admin の場合" do
      let(:params) { base_params.merge(role: "admin") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role が editor の場合" do
      let(:params) { base_params.merge(role: "editor") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role が viewer の場合" do
      let(:params) { base_params.merge(role: "viewer") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role が不正な値の場合" do
      let(:params) { base_params.merge(role: "superadmin") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:role, :inclusion)).to be_present
      end
    end

    context "email が有効な形式の場合" do
      let(:params) { base_params.merge(email: "user@example.com") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "email が不正な形式の場合" do
      let(:params) { base_params.merge(email: "invalid-email") }

      it "format エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:email, :invalid)).to be_present
      end
    end
  end
end
