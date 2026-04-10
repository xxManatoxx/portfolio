require "rails_helper"

RSpec.describe V1::MemberFinder do
  subject(:result) do
    ActsAsTenant.with_tenant(project) { finder.call }
  end

  include_context "project_setup"

  let(:finder) { described_class.new(project: project) }

  let!(:member_with_contract) do
    ActsAsTenant.with_tenant(project) do
      m = create(:member, project: project, created_at: 1.day.from_now)
      create(:service_agreement, project: project, member: m)
      m
    end
  end
  let!(:member_without_contract) do
    ActsAsTenant.with_tenant(project) do
      create(:member, project: project, created_at: 2.days.from_now)
    end
  end

  describe "#call" do
    context "正常系" do
      it "project に属するメンバーを created_at 昇順で返す" do
        expect(result).to eq [member, member_with_contract, member_without_contract]
      end
    end

    context "eager load" do
      it "service_agreement が eager load されている" do
        result.each do |m|
          expect(m.association(:service_agreement)).to be_loaded
        end
      end
    end

    context "テナント分離" do
      let(:other_project) { create(:project) }

      before do
        ActsAsTenant.with_tenant(other_project) do
          create(:member, project: other_project)
        end
      end

      it "他テナントのメンバーは含まれない" do
        expect(result).to contain_exactly(member, member_with_contract, member_without_contract)
      end
    end
  end
end
