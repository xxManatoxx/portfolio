require "rails_helper"

RSpec.describe V1::ResourceEntrySummarySerializer do
  describe "#serializable_hash" do
    subject(:result) { described_class.new(resource_entry).serializable_hash.deep_symbolize_keys }

    let(:project) { create(:project) }
    let(:resource_group) { create(:resource_group, project: project) }
    let(:category) { create(:category, project: project, name: "Consumables Outflow", icon: "utensils") }

    context "nullable な association がすべて存在する場合" do
      let(:payment_method) { create(:payment_method, project: project, name: "現金", method_type: "petty_cash") }
      let(:allocation_tag) { create(:allocation_tag, project: project, name: "固定費") }
      let(:member) { create(:member, project: project, name: "太郎") }
      let(:resource_entry) do
        create(:resource_entry, project: project, resource_group: resource_group, category: category,
                                payment_method: payment_method, allocation_tag: allocation_tag, member: member)
      end

      it "payment_method, allocation_tag, member を association として返す" do
        expect(result[:payment_method]).to eq(id: payment_method.id, name: "現金", method_type: "petty_cash")
        expect(result[:allocation_tag]).to eq(id: allocation_tag.id, name: "固定費")
        expect(result[:member]).to eq(id: member.id, name: "太郎")
        expect(result[:category]).to eq(id: category.id, name: "Consumables Outflow", icon: "utensils")
      end
    end

    context "nullable な association がすべて nil の場合" do
      let(:resource_entry) do
        create(:resource_entry, project: project, resource_group: resource_group, category: category,
                                payment_method: nil, allocation_tag: nil, member: nil)
      end

      it "payment_method, allocation_tag, member が nil を返す" do
        expect(result[:payment_method]).to be_nil
        expect(result[:allocation_tag]).to be_nil
        expect(result[:member]).to be_nil
      end
    end
  end
end
