# == Schema Information
#
# Table name: resource_entries
#
#  id                  :uuid             not null, primary key
#  cancelled_at        :datetime
#  effective_date      :date             not null
#  entry_date          :date             not null
#  estimated_value     :integer
#  memo                :text
#  name                :string           not null
#  item_type :string           not null
#  status              :string           default(NULL), not null
#  value               :integer          not null
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  allocation_tag_id   :uuid
#  category_id         :uuid
#  member_id           :uuid
#  payment_method_id   :uuid
#  project_id          :uuid             not null
#  item_group_id   :uuid             not null
#
# Indexes
#
#  idx_on_project_id_status_effective_date_07b073afdc       (project_id,status,effective_date)
#  index_resource_entries_on_allocation_tag_id              (allocation_tag_id)
#  index_resource_entries_on_category_id                    (category_id)
#  index_resource_entries_on_member_id                      (member_id)
#  index_resource_entries_on_payment_method_id              (payment_method_id)
#  index_resource_entries_on_project_id                     (project_id)
#  index_resource_entries_on_project_id_and_effective_date  (project_id,effective_date)
#  index_resource_entries_on_item_group_id              (item_group_id)
#
# Foreign Keys
#
#  fk_rails_...  (allocation_tag_id => allocation_tags.id) ON DELETE => nullify
#  fk_rails_...  (category_id => categories.id) ON DELETE => restrict
#  fk_rails_...  (member_id => members.id) ON DELETE => nullify
#  fk_rails_...  (payment_method_id => payment_methods.id) ON DELETE => restrict
#  fk_rails_...  (project_id => projects.id) ON DELETE => cascade
#  fk_rails_...  (item_group_id => resource_groups.id) ON DELETE => cascade
#
require "rails_helper"

RSpec.describe ResourceEntry, type: :model do
  include_context "project_setup"

  let(:resource_group) { create(:resource_group, project: project) }
  let(:supply_category) { create(:category, project: project, item_type: "supply") }
  let(:allocation_category) { create(:category, project: project, item_type: "allocation") }

  describe ".sum_value" do
    it "Valueの合計を返す" do
      ActsAsTenant.with_tenant(project) do
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                value: 1000)
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                value: 2000)

        expect(described_class.sum_value).to eq 3000
      end
    end
  end

  describe ".net_value" do
    it "Inflow合計 - Outflow合計を返す" do
      ActsAsTenant.with_tenant(project) do
        create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                item_type: "supply", value: 10_000)
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                item_type: "allocation", value: 3000)

        expect(described_class.net_value).to eq 7000
      end
    end
  end

  describe ".active" do
    it "cancelled_at が nil のレコードのみ返す" do
      ActsAsTenant.with_tenant(project) do
        active = create(:resource_entry, project: project, resource_group: resource_group,
                                         category: allocation_category)
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                cancelled_at: Time.current)

        expect(described_class.active).to eq [active]
      end
    end
  end

  describe ".for_period" do
    it "effective_date が範囲内のレコードを返す" do
      ActsAsTenant.with_tenant(project) do
        in_range = create(:resource_entry,
                          project: project, resource_group: resource_group, category: allocation_category,
                          entry_date: Date.new(2026, 4, 15))
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                entry_date: Date.new(2026, 5, 15))

        range = Date.new(2026, 4, 1)..Date.new(2026, 4, 30)
        expect(described_class.for_period(range)).to eq [in_range]
      end
    end
  end

  describe "#set_effective_date!" do
    context "Credit Channelの場合" do
      let(:payment_method) do
        pm = create(:payment_method, project: project, method_type: "institutional_billing")
        create(:institutional_billing_setting, payment_method: pm, closing_day: 15, settlement_day: 10,
                                               settlement_offset_months: 1)
        pm
      end

      it "payment_method から effective_date が計算されること" do
        item = described_class.new(entry_date: Date.new(2026, 4, 1), payment_method: payment_method)
        item.set_effective_date!

        expect(item.effective_date).to eq Date.new(2026, 5, 10)
      end
    end

    context "payment_method が nil の場合" do
      it "entry_date がそのまま effective_date になること" do
        item = described_class.new(entry_date: Date.new(2026, 4, 1))
        item.set_effective_date!

        expect(item.effective_date).to eq Date.new(2026, 4, 1)
      end
    end

    it "self を返すこと（メソッドチェーン用）" do
      item = described_class.new(entry_date: Date.new(2026, 4, 1))
      expect(item.set_effective_date!).to eq item
    end
  end
end
