require "rails_helper"

RSpec.describe V1::ResourceEntrySearchForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:params) { base_params }
  let(:base_params) { {} }

  describe "#valid?" do
    context "デフォルト値の場合" do
      it "page=1, per_page=20 で valid になる" do
        expect(form).to be_valid
        expect(form).to have_attributes(page: 1, per_page: 20)
      end
    end

    context "month が正しい形式（yyyy-MM）の場合" do
      let(:params) { base_params.merge(month: "2026-04") }

      it { is_expected.to be_valid }
    end

    context "month が不正な形式の場合" do
      let(:params) { base_params.merge(month: "2026/04") }

      it "format エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:month, :invalid)).to be_present
      end
    end

    context "month が空文字の場合" do
      let(:params) { base_params.merge(month: "") }

      it { is_expected.to be_valid }
    end

    context "item_type が supply の場合" do
      let(:params) { base_params.merge(item_type: "supply") }

      it { is_expected.to be_valid }
    end

    context "item_type が allocation の場合" do
      let(:params) { base_params.merge(item_type: "allocation") }

      it { is_expected.to be_valid }
    end

    context "item_type が不正な値の場合" do
      let(:params) { base_params.merge(item_type: "invalid") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:item_type, :inclusion)).to be_present
      end
    end

    context "status が planned の場合" do
      let(:params) { base_params.merge(status: "planned") }

      it { is_expected.to be_valid }
    end

    context "status が不正な値の場合" do
      let(:params) { base_params.merge(status: "invalid") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:status, :inclusion)).to be_present
      end
    end

    context "sort が effective_date_desc の場合" do
      let(:params) { base_params.merge(sort: "effective_date_desc") }

      it { is_expected.to be_valid }
    end

    context "sort が effective_date_asc の場合" do
      let(:params) { base_params.merge(sort: "effective_date_asc") }

      it { is_expected.to be_valid }
    end

    context "sort が value_desc の場合" do
      let(:params) { base_params.merge(sort: "value_desc") }

      it { is_expected.to be_valid }
    end

    context "sort が value_asc の場合" do
      let(:params) { base_params.merge(sort: "value_asc") }

      it { is_expected.to be_valid }
    end

    context "sort が不正な値の場合" do
      let(:params) { base_params.merge(sort: "invalid_sort") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:sort, :inclusion)).to be_present
      end
    end

    context "page が 0 の場合" do
      let(:params) { base_params.merge(page: 0) }

      it "greater_than エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:page, :greater_than)).to be_present
      end
    end

    context "per_page が 101 の場合" do
      let(:params) { base_params.merge(per_page: 101) }

      it "less_than_or_equal_to エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:per_page, :less_than_or_equal_to)).to be_present
      end
    end
  end

  describe "#to_finder_params" do
    subject(:result) { form.to_finder_params }

    let(:params) do
      {
        month: "2026-04",
        category_id: SecureRandom.uuid,
        item_type: "allocation",
        sort: "value_desc",
        page: 2,
        per_page: 10,
        payment_method_id: "",
        status: ""
      }
    end

    it "blank を除外し、page/per_page を含まないハッシュを返す" do
      expect(result).to include(:month, :category_id, :item_type, :sort)
      expect(result).not_to include(:page, :per_page)
      expect(result).not_to include(:payment_method_id, :status)
    end
  end
end
