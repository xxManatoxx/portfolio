# == Schema Information
#
# Table name: payment_methods
#
#  id          :uuid             not null, primary key
#  archived_at :datetime
#  method_type :string           not null
#  name        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  project_id  :uuid             not null
#
# Indexes
#
#  index_payment_methods_on_project_id  (project_id)
#
# Foreign Keys
#
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#
require "rails_helper"

RSpec.describe PaymentMethod, type: :model do
  include_context "project_setup"

  describe "#calculate_effective_date" do
    context "Credit Channelの場合" do
      let(:payment_method) do
        pm = create(:payment_method, project: project, method_type: "institutional_billing")
        create(:institutional_billing_setting, payment_method: pm, closing_day: 15, settlement_day: 10,
                                               settlement_offset_months: 1)
        pm
      end

      context "Transaction DateがSettlement Date以下（当月請求）" do
        it "Deferred Payment: 2026-04-01, Settlement Date15, オフセット1, Due Date10 → 2026-05-10" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 1))
          expect(result).to eq Date.new(2026, 5, 10)
        end
      end

      context "Transaction DateがSettlement Dateちょうど（当月請求）" do
        it "Deferred Payment: 2026-04-15, Settlement Date15, オフセット1, Due Date10 → 2026-05-10" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 15))
          expect(result).to eq Date.new(2026, 5, 10)
        end
      end

      context "Transaction DateがSettlement Dateより大きい（翌月請求）" do
        it "2026-04-16, Settlement Date15, オフセット1, Due Date10 → 2026-06-10" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 16))
          expect(result).to eq Date.new(2026, 6, 10)
        end
      end

      context "年またぎ" do
        it "12月購入・当月請求・Deferred Payment → 2027-01-10" do
          result = payment_method.calculate_effective_date(Date.new(2026, 12, 1))
          expect(result).to eq Date.new(2027, 1, 10)
        end

        it "12月末購入・翌月請求・Deferred Payment → 2027-02-10" do
          result = payment_method.calculate_effective_date(Date.new(2026, 12, 31))
          expect(result).to eq Date.new(2027, 2, 10)
        end
      end

      context "settlement_offset_months が 0 の場合" do
        let(:payment_method) do
          pm = create(:payment_method, project: project, method_type: "institutional_billing")
          create(:institutional_billing_setting, payment_method: pm, closing_day: 15, settlement_day: 25,
                                                 settlement_offset_months: 0)
          pm
        end

        it "2026-04-01 → 2026-04-25（当月払い）" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 1))
          expect(result).to eq Date.new(2026, 4, 25)
        end

        it "2026-04-30 → 2026-05-25（翌月請求・当月払い）" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 30))
          expect(result).to eq Date.new(2026, 5, 25)
        end
      end

      context "settlement_offset_months が 2 の場合" do
        let(:payment_method) do
          pm = create(:payment_method, project: project, method_type: "institutional_billing")
          create(:institutional_billing_setting, payment_method: pm, closing_day: 15, settlement_day: 5,
                                                 settlement_offset_months: 2)
          pm
        end

        it "2026-04-15 → 2026-06-05（翌々月払い）" do
          result = payment_method.calculate_effective_date(Date.new(2026, 4, 15))
          expect(result).to eq Date.new(2026, 6, 5)
        end
      end
    end

    context "settlement_day が月末を超える場合" do
      let(:payment_method) do
        pm = create(:payment_method, project: project, method_type: "institutional_billing")
        create(:institutional_billing_setting, payment_method: pm, closing_day: 15, settlement_day: 31,
                                               settlement_offset_months: 1)
        pm
      end

      it "2月の場合は 28日（or 29日）に丸められること" do
        result = payment_method.calculate_effective_date(Date.new(2026, 1, 10))
        expect(result).to eq Date.new(2026, 2, 28)
      end

      it "4月の場合は 30日に丸められること" do
        result = payment_method.calculate_effective_date(Date.new(2026, 3, 10))
        expect(result).to eq Date.new(2026, 4, 30)
      end

      it "31日がある月はそのまま 31日" do
        result = payment_method.calculate_effective_date(Date.new(2026, 12, 10))
        expect(result).to eq Date.new(2027, 1, 31)
      end
    end

    context "非Credit Channelの場合" do
      let(:payment_method) { create(:payment_method, project: project, method_type: "petty_cash") }

      it "entry_date をそのまま返す" do
        result = payment_method.calculate_effective_date(Date.new(2026, 4, 1))
        expect(result).to eq Date.new(2026, 4, 1)
      end
    end
  end
end
