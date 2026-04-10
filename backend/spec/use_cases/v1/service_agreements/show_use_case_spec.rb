require "rails_helper"

RSpec.describe V1::ServiceAgreements::ShowUseCase do
  include_context "project_setup"

  let(:target_member) { create(:member, project: project, name: "アルバイト太郎") }
  let!(:service_agreement) do
    ActsAsTenant.with_tenant(project) do
      create(:service_agreement, project: project, member: target_member, base_unit_rate: 1200)
    end
  end

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(
          member: membership,
          project: project,
          member_id: target_member.id
        ).call
      end
    end

    context "正常系" do
      it "対象メンバーの ServiceAgreement を返す" do
        expect(result).to be_a(ServiceAgreement)
        expect(result).to eq service_agreement
        expect(result.base_unit_rate).to eq 1200
      end
    end

    context "ServiceAgreement が存在しない場合" do
      let(:member_without_contract) { create(:member, project: project, name: "契約なし太郎") }

      it "ActiveRecord::RecordNotFound が発生する" do
        use_case = described_class.new(
          member: membership,
          project: project,
          member_id: member_without_contract.id
        )
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(ActiveRecord::RecordNotFound)
        end
      end
    end
  end

  describe "認可" do
    context "viewer の場合" do
      let(:viewer_user) { create(:user) }
      let(:viewer_membership) { create(:project_membership, user: viewer_user, project: project, role: "viewer") }

      it "正常にアクセスできる" do
        ActsAsTenant.with_tenant(project) do
          result = described_class.new(
            member: viewer_membership,
            project: project,
            member_id: target_member.id
          ).call
          expect(result).to eq service_agreement
        end
      end
    end
  end
end
