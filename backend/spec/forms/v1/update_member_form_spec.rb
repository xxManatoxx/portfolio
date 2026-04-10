require "rails_helper"

RSpec.describe V1::UpdateMemberForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) { { name: "太郎" } }
  let(:params) { base_params }

  describe "#initialize" do
    context "name が空文字の場合" do
      let(:params) { base_params.merge(name: "") }

      it "nil に正規化される" do
        expect(form.name).to be_nil
      end
    end

    context "role が空文字の場合" do
      let(:params) { base_params.merge(role: "") }

      it "nil に正規化される" do
        expect(form.role).to be_nil
      end
    end
  end

  describe "#valid?" do
    context "name のみ指定した場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role のみ指定した場合" do
      let(:params) { { role: "editor" } }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "name と role 両方指定した場合" do
      let(:params) { { name: "花子", role: "viewer" } }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "name も role も未指定の場合" do
      let(:params) { {} }

      it "base に blank エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:base, :blank)).to be_present
      end
    end

    context "name も role も空文字の場合" do
      let(:params) { { name: "", role: "" } }

      it "base に blank エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:base, :blank)).to be_present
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
      let(:params) { { role: "admin" } }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role が viewer の場合" do
      let(:params) { { role: "viewer" } }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "role が不正な値の場合" do
      let(:params) { { role: "superadmin" } }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:role, :inclusion)).to be_present
      end
    end
  end

  describe "#attributes_to_update" do
    context "name のみ指定した場合" do
      let(:params) { { name: "太郎" } }

      it "name のみ含むハッシュを返す" do
        expect(form.attributes_to_update).to eq({ name: "太郎" })
      end
    end

    context "role のみ指定した場合" do
      let(:params) { { role: "editor" } }

      it "role のみ含むハッシュを返す" do
        expect(form.attributes_to_update).to eq({ role: "editor" })
      end
    end

    context "name と role 両方指定した場合" do
      let(:params) { { name: "花子", role: "viewer" } }

      it "両方含むハッシュを返す" do
        expect(form.attributes_to_update).to eq({ name: "花子", role: "viewer" })
      end
    end

    context "name も role も空文字の場合" do
      let(:params) { { name: "", role: "" } }

      it "空のハッシュを返す" do
        expect(form.attributes_to_update).to eq({})
      end
    end
  end
end
