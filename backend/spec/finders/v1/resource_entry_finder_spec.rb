require "rails_helper"

RSpec.describe V1::ResourceEntryFinder do
  subject(:result) do
    ActsAsTenant.with_tenant(project) { finder.call(**params) }
  end

  include_context "project_setup"

  let!(:allocation_item) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_entry,
             project: project, resource_group: resource_group, category: category,
             item_type: "allocation", name: "食料品", value: 3000,
             entry_date: Date.current.beginning_of_month + 1,
             effective_date: Date.current.beginning_of_month + 1,
             status: "planned")
    end
  end
  let!(:supply_item) do
    ActsAsTenant.with_tenant(project) do
      create(:resource_entry,
             project: project, resource_group: resource_group, category: supply_category,
             item_type: "supply", name: "Main Revenue", value: 300_000,
             entry_date: Date.current.beginning_of_month + 9,
             effective_date: Date.current.beginning_of_month + 9,
             status: "committed")
    end
  end
  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:supply_category) { create(:category, project: project, item_type: "supply") }
  let(:resource_group) { create(:resource_group, project: project) }
  let(:finder) { described_class.new(project: project) }
  let(:params) { {} }

  describe "#call" do
    context "パラメータを指定しない場合" do
      it "当月のResourceEntryを effective_date 降順で返す" do
        expect(result).to contain_exactly(allocation_item, supply_item)
        expect(result.first.effective_date).to be >= result.last.effective_date
      end
    end

    context "month を指定した場合" do
      let(:next_month) { Date.current >> 1 }
      let(:params) { { month: next_month.strftime("%Y-%m") } }

      let!(:next_month_item) do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry,
                 project: project, resource_group: resource_group, category: category,
                 effective_date: next_month.beginning_of_month + 5)
        end
      end

      it "指定月のResourceEntryのみ返す" do
        expect(result).to contain_exactly(next_month_item)
      end
    end

    context "item_type を supply に指定した場合" do
      let(:params) { { item_type: "supply" } }

      it "supply のResourceEntryのみ返す" do
        expect(result).to contain_exactly(supply_item)
      end
    end

    context "status を committed に指定した場合" do
      let(:params) { { status: "committed" } }

      it "committed のResourceEntryのみ返す" do
        expect(result).to contain_exactly(supply_item)
      end
    end

    context "category_id を指定した場合" do
      let(:params) { { category_id: category.id } }

      it "指定カテゴリのResourceEntryのみ返す" do
        expect(result).to contain_exactly(allocation_item)
      end
    end

    context "sort を value_desc に指定した場合" do
      let(:params) { { sort: "value_desc" } }

      it "Valueの高い順に返す" do
        expect(result).to eq [supply_item, allocation_item]
      end
    end

    context "sort を value_asc に指定した場合" do
      let(:params) { { sort: "value_asc" } }

      it "Valueの低い順に返す" do
        expect(result).to eq [allocation_item, supply_item]
      end
    end

    context "キャンセル済みResourceEntryが存在する場合" do
      let!(:cancelled_item) do
        ActsAsTenant.with_tenant(project) do
          create(:resource_entry,
                 project: project, resource_group: resource_group, category: category,
                 effective_date: Date.current.beginning_of_month + 3,
                 cancelled_at: Time.current)
        end
      end

      it "キャンセル済みも含めて返す" do
        expect(result).to contain_exactly(allocation_item, supply_item, cancelled_item)
      end
    end

    context "テナント分離" do
      let(:other_project) { create(:project) }

      before do
        ActsAsTenant.with_tenant(other_project) do
          other_category = create(:category, project: other_project)
          group = create(:resource_group, project: other_project)
          create(:resource_entry,
                 project: other_project, resource_group: group, category: other_category,
                 effective_date: Date.current.beginning_of_month + 1)
        end
      end

      it "他テナントのResourceEntryは含まれない" do
        expect(result).to contain_exactly(allocation_item, supply_item)
      end
    end
  end
end
