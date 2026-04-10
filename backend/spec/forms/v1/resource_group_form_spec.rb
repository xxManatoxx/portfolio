require "rails_helper"

RSpec.describe V1::ResourceGroupForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:valid_item) do
    {
      item_type: "allocation",
      value: 3000,
      category_id: SecureRandom.uuid,
      entry_date: Date.current,
      status: "planned"
    }
  end
  let(:params) { base_params }
  let(:base_params) { { name: "Consumables Outflow", items: [valid_item] } }

  describe "#valid?" do
    context "有効なパラメータの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "resource_entries が空の場合" do
      let(:params) { base_params.merge(items: []) }

      it "エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:items]).to be_present
      end
    end

    context "1件目のエントリーが不正な場合" do
      let(:params) { base_params.merge(items: [valid_item.merge(value: 0)]) }

      it "items[0].value 形式のキーにエラーが付く" do
        expect(form).to be_invalid
        expect(form.errors[:"items[0].value"]).to be_present
      end
    end

    context "2件目のエントリーが不正な場合" do
      let(:params) { base_params.merge(items: [valid_item, valid_item.merge(value: -1)]) }

      it "items[1].value にエラーが付き、1件目にはエラーが付かない" do
        expect(form).to be_invalid
        expect(form.errors[:"items[1].value"]).to be_present
        expect(form.errors[:"items[0].value"]).to be_blank
      end
    end

    context "複数エントリーがそれぞれ不正な場合" do
      let(:params) do
        base_params.merge(items: [
                            valid_item.merge(value: 0),
                            valid_item.merge(value: -1)
                          ])
      end

      it "各インデックスのキーに独立してエラーが付く" do
        expect(form).to be_invalid
        expect(form.errors[:"items[0].value"]).to be_present
        expect(form.errors[:"items[1].value"]).to be_present
      end
    end
  end
end
