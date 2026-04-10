require "rails_helper"

RSpec.describe DashboardSummaryQuery do
  include_context "project_setup"

  let(:allocation_category) do
    create(:category, project: project, name: "Consumables Outflow", item_type: "allocation")
  end
  let(:supply_category) { create(:category, project: project, name: "Main Revenue", item_type: "supply") }
  let(:resource_group) { create(:resource_group, project: project) }
  let(:today) { Date.new(2026, 4, 15) }

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(project: project, today: today).call
      end
    end

    context "当月のResourceEntryが存在する場合" do
      before do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                  item_type: "supply", value: 300_000,
                                  effective_date: today, entry_date: today, status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 100_000,
                                  effective_date: today, entry_date: today, status: "planned")
        end
      end

      it "当月の Outlook を返すこと" do
        expect(result.current_month_outlook).to have_attributes(
          supply: 300_000,
          allocation: 100_000,
          balance: 200_000
        )
      end

      it "当月の月間フロー・Current Status・カテゴリ別集計を返すこと", :aggregate_failures do
        expect(result.current_month_flow).to have_attributes(
          supply: 300_000,
          allocation: 100_000,
          balance: 200_000
        )
        expect(result.current_month_balance_outlook).to eq 200_000
        expect(result.category_allocations).to contain_exactly(
          have_attributes(category_name: "Consumables Outflow", total_value: 100_000)
        )
      end
    end

    context "当月+来月のResourceEntryが存在する場合" do
      before do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                  item_type: "supply", value: 300_000,
                                  effective_date: today, entry_date: today, status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 100_000,
                                  effective_date: today, entry_date: today, status: "planned")
          create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                  item_type: "supply", value: 250_000,
                                  effective_date: today.next_month, entry_date: today.next_month, status: "planned")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 80_000,
                                  effective_date: today.next_month, entry_date: today.next_month, status: "planned")
        end
      end

      it "来月末までの累積Current Statusと各月のCurrent Statusを返すこと", :aggregate_failures do
        # 当月: 300_000 - 100_000 = 200_000
        expect(result.current_month_balance_outlook).to eq 200_000
        # 当月+来月: (300_000 + 250_000) - (100_000 + 80_000) = 370_000
        expect(result.balance_outlook_through_next_month).to eq 370_000
      end

      it "来月の Outlook を返すこと" do
        expect(result.next_month_outlook).to have_attributes(
          supply: 250_000,
          allocation: 80_000,
          balance: 170_000
        )
      end
    end

    context "来月分のResourceEntryのみ存在する場合" do
      before do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                  item_type: "supply", value: 250_000,
                                  effective_date: today.next_month, entry_date: today.next_month, status: "planned")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 80_000,
                                  effective_date: today.next_month, entry_date: today.next_month, status: "planned")
        end
      end

      it "当月のCurrent Statusは 0、来月末までの累積Current Statusに来月分が含まれること", :aggregate_failures do
        expect(result.current_month_balance_outlook).to eq 0
        # 来月のみ: 250_000 - 80_000 = 170_000
        expect(result.balance_outlook_through_next_month).to eq 170_000
      end

      it "当月のフローは 0 であること" do
        expect(result.current_month_flow).to have_attributes(supply: 0, allocation: 0, balance: 0)
      end
    end

    context "pending_check_count の境界値" do
      before do
        ActsAsTenant.with_tenant(project) do
          # effective_date が昨日 + planned → カウント対象
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 1_000,
                                  effective_date: today - 1, entry_date: today - 1, status: "planned")
          # effective_date が当日 + planned → カウント対象外（...today は today を含まない）
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 2_000,
                                  effective_date: today, entry_date: today, status: "planned")
          # effective_date が明日 + planned → カウント対象外
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 3_000,
                                  effective_date: today + 1, entry_date: today + 1, status: "planned")
          # effective_date が昨日 + committed → カウント対象外
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 4_000,
                                  effective_date: today - 1, entry_date: today - 1, status: "committed")
        end
      end

      it "effective_date < today かつ planned のみカウントすること" do
        expect(result.pending_check_count).to eq 1
      end
    end

    context "カテゴリ別集計の順序" do
      let(:housing_category) { create(:category, project: project, name: "住居", item_type: "allocation") }
      let(:transport_category) { create(:category, project: project, name: "交通", item_type: "allocation") }

      before do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 30_000,
                                  effective_date: today, entry_date: today, status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: housing_category,
                                  item_type: "allocation", value: 80_000,
                                  effective_date: today, entry_date: today, status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: transport_category,
                                  item_type: "allocation", value: 15_000,
                                  effective_date: today, entry_date: today, status: "committed")
        end
      end

      it "Valueの大きいカテゴリから降順に並ぶこと" do
        expect(result.category_allocations.map(&:category_name)).to eq ["住居", "Consumables Outflow", "交通"]
      end
    end

    context "yearly_outlook の検証" do
      before do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                  item_type: "supply", value: 300_000,
                                  effective_date: Date.new(today.year, 1, 25), entry_date: Date.new(today.year, 1, 25),
                                  status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 50_000,
                                  effective_date: today, entry_date: today, status: "committed")
          create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                  item_type: "allocation", value: 100_000,
                                  effective_date: Date.new(today.year, 12, 20),
                                  entry_date: Date.new(today.year, 12, 20),
                                  status: "planned")
        end
      end

      it "年間の収支合計を返すこと" do
        # 300_000 - 50_000 - 100_000 = 150_000
        expect(result.yearly_outlook).to eq 150_000
      end
    end

    context "データなしの場合" do
      it "すべての値が 0 であること", :aggregate_failures do
        expect(result.current_month_balance_outlook).to eq 0
        expect(result.balance_outlook_through_next_month).to eq 0
        expect(result.yearly_outlook).to eq 0
        expect(result.pending_check_count).to eq 0
        expect(result.current_month_flow).to have_attributes(supply: 0, allocation: 0)
        expect(result.category_allocations).to eq []
      end
    end

    context "テナント分離" do
      let(:other_project) { create(:project) }

      before do
        ActsAsTenant.with_tenant(other_project) do
          other_group = create(:resource_group, project: other_project)
          other_category = create(:category, project: other_project, item_type: "allocation")
          create(:resource_entry, project: other_project, resource_group: other_group, category: other_category,
                                  item_type: "allocation", value: 50_000,
                                  effective_date: today, entry_date: today, status: "committed")
        end
      end

      it "テナント内のデータのみ集計されること" do
        expect(result.current_month_flow.allocation).to eq 0
      end
    end
  end
end
