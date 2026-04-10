require "rails_helper"

RSpec.describe V1::ResourceEntryForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) do
    {
      item_type: "allocation",
      value: 3000,
      category_id: SecureRandom.uuid,
      entry_date: Date.current,
      status: "planned"
    }
  end
  let(:params) { base_params }

  describe "#initialize" do
    context "payment_method_id が空文字の場合" do
      let(:params) { base_params.merge(payment_method_id: "") }

      it "nil に正規化される" do
        expect(form.payment_method_id).to be_nil
      end
    end

    context "allocation_tag_id が空文字の場合" do
      let(:params) { base_params.merge(allocation_tag_id: "") }

      it "nil に正規化される" do
        expect(form.allocation_tag_id).to be_nil
      end
    end

    context "member_id が空文字の場合" do
      let(:params) { base_params.merge(member_id: "") }

      it "nil に正規化される" do
        expect(form.member_id).to be_nil
      end
    end

    context "memo が空文字の場合" do
      let(:params) { base_params.merge(memo: "") }

      it "nil に正規化される" do
        expect(form.memo).to be_nil
      end
    end

    context "category_id が空文字の場合" do
      let(:params) { base_params.merge(category_id: "") }

      it "nil に正規化される" do
        expect(form.category_id).to be_nil
      end
    end
  end

  describe "#valid?" do
    context "有効なパラメータの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "item_type が supply の場合" do
      let(:params) { base_params.merge(item_type: "supply") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "category_id が nil の場合" do
      let(:params) { base_params.merge(category_id: nil) }

      it "バリデーションが通る（未分類対応）" do
        expect(form).to be_valid
      end
    end

    context "item_type が nil の場合" do
      let(:params) { base_params.merge(item_type: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:item_type, :blank)).to be_present
      end
    end

    context "item_type が不正な値の場合" do
      let(:params) { base_params.merge(item_type: "invalid") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:item_type, :inclusion)).to be_present
      end
    end

    context "value が 0 の場合" do
      let(:params) { base_params.merge(value: 0) }

      it "greater_than エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:value, :greater_than)).to be_present
      end
    end

    context "value が負の値の場合" do
      let(:params) { base_params.merge(value: -1) }

      it "greater_than エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:value, :greater_than)).to be_present
      end
    end

    context "value が小数の場合" do
      let(:params) { base_params.merge(value: 1.5) }

      # ActiveModel の :integer 型が自動キャストするため 1 として valid になる
      # 小数の拒否は OpenAPI スキーマ検証（skooma）のレイヤーで担保
      it "整数にキャストされて valid になる" do
        expect(form).to be_valid
      end
    end

    context "status が不正な値の場合" do
      let(:params) { base_params.merge(status: "invalid") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:status, :inclusion)).to be_present
      end
    end

    context "memo が 500 文字を超える場合" do
      let(:params) { base_params.merge(memo: "a" * 501) }

      it "too_long エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:memo, :too_long)).to be_present
      end
    end

    context "memo が 500 文字の場合" do
      let(:params) { base_params.merge(memo: "a" * 500) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end
  end
end
