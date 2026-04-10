require "rails_helper"

RSpec.describe V1::ServiceAgreementForm, type: :model do
  subject(:form) { described_class.new(params) }

  let(:base_params) do
    {
      base_unit_rate: 1000,
      closing_day: 25,
      settlement_day: 15,
      settlement_offset_months: 1
    }
  end
  let(:params) { base_params }

  describe "#valid?" do
    context "必須Activity ResourceEntryのみの場合" do
      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "全Activity ResourceEntryを指定した場合" do
      let(:params) do
        base_params.merge(
          fixed_overhead_allowance: 500,
          overhead_allowance_unit: "daily"
        )
      end

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "base_unit_rate が nil の場合" do
      let(:params) { base_params.merge(base_unit_rate: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:base_unit_rate, :blank)).to be_present
      end
    end

    context "base_unit_rate が 0 の場合" do
      let(:params) { base_params.merge(base_unit_rate: 0) }

      it "greater_than_or_equal_to エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:base_unit_rate, :greater_than_or_equal_to)).to be_present
      end
    end

    context "base_unit_rate が 1 の場合" do
      let(:params) { base_params.merge(base_unit_rate: 1) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "base_unit_rate が負の値の場合" do
      let(:params) { base_params.merge(base_unit_rate: -1) }

      it "greater_than_or_equal_to エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:base_unit_rate, :greater_than_or_equal_to)).to be_present
      end
    end

    context "fixed_overhead_allowance が nil の場合" do
      let(:params) { base_params.merge(fixed_overhead_allowance: nil) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "fixed_overhead_allowance が 0 の場合" do
      let(:params) { base_params.merge(fixed_overhead_allowance: 0) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "fixed_overhead_allowance が負の値の場合" do
      let(:params) { base_params.merge(fixed_overhead_allowance: -1) }

      it "greater_than_or_equal_to エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:fixed_overhead_allowance, :greater_than_or_equal_to)).to be_present
      end
    end

    context "overhead_allowance_unit が daily の場合" do
      let(:params) { base_params.merge(overhead_allowance_unit: "daily") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "overhead_allowance_unit が monthly の場合" do
      let(:params) { base_params.merge(overhead_allowance_unit: "monthly") }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "overhead_allowance_unit が nil の場合" do
      let(:params) { base_params.merge(overhead_allowance_unit: nil) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "overhead_allowance_unit が不正な値の場合" do
      let(:params) { base_params.merge(overhead_allowance_unit: "weekly") }

      it "inclusion エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:overhead_allowance_unit, :inclusion)).to be_present
      end
    end

    context "closing_day が nil の場合" do
      let(:params) { base_params.merge(closing_day: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:closing_day, :blank)).to be_present
      end
    end

    context "closing_day が 0 の場合" do
      let(:params) { base_params.merge(closing_day: 0) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:closing_day]).to be_present
      end
    end

    context "closing_day が 1 の場合" do
      let(:params) { base_params.merge(closing_day: 1) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "closing_day が 31 の場合" do
      let(:params) { base_params.merge(closing_day: 31) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "closing_day が 32 の場合" do
      let(:params) { base_params.merge(closing_day: 32) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:closing_day]).to be_present
      end
    end

    context "settlement_day が nil の場合" do
      let(:params) { base_params.merge(settlement_day: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:settlement_day, :blank)).to be_present
      end
    end

    context "settlement_day が 0 の場合" do
      let(:params) { base_params.merge(settlement_day: 0) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:settlement_day]).to be_present
      end
    end

    context "settlement_day が 1 の場合" do
      let(:params) { base_params.merge(settlement_day: 1) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "settlement_day が 31 の場合" do
      let(:params) { base_params.merge(settlement_day: 31) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "settlement_day が 32 の場合" do
      let(:params) { base_params.merge(settlement_day: 32) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:settlement_day]).to be_present
      end
    end

    context "settlement_offset_months が nil の場合" do
      let(:params) { base_params.merge(settlement_offset_months: nil) }

      it "presence エラーになる" do
        expect(form).to be_invalid
        expect(form.errors.where(:settlement_offset_months, :blank)).to be_present
      end
    end

    context "settlement_offset_months が -1 の場合" do
      let(:params) { base_params.merge(settlement_offset_months: -1) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:settlement_offset_months]).to be_present
      end
    end

    context "settlement_offset_months が 0 の場合" do
      let(:params) { base_params.merge(settlement_offset_months: 0) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "settlement_offset_months が 2 の場合" do
      let(:params) { base_params.merge(settlement_offset_months: 2) }

      it "バリデーションが通る" do
        expect(form).to be_valid
      end
    end

    context "settlement_offset_months が 3 の場合" do
      let(:params) { base_params.merge(settlement_offset_months: 3) }

      it "範囲外エラーになる" do
        expect(form).to be_invalid
        expect(form.errors[:settlement_offset_months]).to be_present
      end
    end
  end

  describe "#to_attributes" do
    context "必須Activity ResourceEntryのみの場合" do
      it "必須Activity ResourceEntryを含むハッシュを返す" do
        expect(form.to_attributes).to eq({
                                           base_unit_rate: 1000,
                                           closing_day: 25,
                                           settlement_day: 15,
                                           settlement_offset_months: 1
                                         })
      end
    end

    context "全Activity ResourceEntryを指定した場合" do
      let(:params) do
        base_params.merge(
          fixed_overhead_allowance: 500,
          overhead_allowance_unit: "daily"
        )
      end

      it "全Activity ResourceEntryを含むハッシュを返す" do
        expect(form.to_attributes).to eq({
                                           base_unit_rate: 1000,
                                           fixed_overhead_allowance: 500,
                                           overhead_allowance_unit: "daily",
                                           closing_day: 25,
                                           settlement_day: 15,
                                           settlement_offset_months: 1
                                         })
      end
    end

    context "fixed_overhead_allowance が nil の場合" do
      let(:params) { base_params.merge(fixed_overhead_allowance: nil) }

      it "fixed_overhead_allowance を含まないハッシュを返す" do
        expect(form.to_attributes).not_to have_key(:fixed_overhead_allowance)
      end
    end
  end
end
