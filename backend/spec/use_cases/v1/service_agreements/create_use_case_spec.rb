require "rails_helper"

RSpec.describe V1::ServiceAgreements::CreateUseCase do
  include_context "project_setup"

  let(:target_member) { create(:member, project: project, name: "アルバイト太郎") }

  let(:form) do
    V1::ServiceAgreementForm.new(
      base_unit_rate: 1200,
      fixed_overhead_allowance: 500,
      fixed_overhead_allowance_unit: "daily",
      closing_day: 15,
      settlement_day: 25,
      settlement_offset_months: 1
    )
  end

  before { target_member }

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(
          member: membership,
          project: project,
          form: form,
          member_id: target_member.id
        ).call
      end
    end

    context "正常系" do
      it "ServiceAgreement を 1 件作成する" do
        expect { result }.to change(ServiceAgreement, :count).by(1)
      end

      it "ActivityLog を 1 件記録する" do
        expect { result }.to change(ActivityLog, :count).by(1)
      end

      it "作成された ServiceAgreement の属性が正しい" do
        contract = result
        expect(contract).to be_a(ServiceAgreement)
        expect(contract.base_unit_rate).to eq 1200
        expect(contract.fixed_overhead_allowance).to eq 500
        expect(contract.closing_day).to eq 15
        expect(contract.settlement_day).to eq 25
        expect(contract.member).to eq target_member
      end

      it "ActivityLog に action=create、target_type=ServiceAgreement が記録される" do
        result
        log = ActivityLog.find_by!(target_type: "ServiceAgreement", action: "create")
        expect(log.actor_name).to eq member.name
        expect(log.summary).to include("アルバイト太郎")
      end
    end
  end

  describe "認可" do
    context "viewer の場合" do
      let(:viewer_user) { create(:user) }
      let(:viewer_membership) { create(:project_membership, user: viewer_user, project: project, role: "viewer") }

      it "Pundit::NotAuthorizedError が発生する" do
        use_case = described_class.new(
          member: viewer_membership,
          project: project,
          form: form,
          member_id: target_member.id
        )
        ActsAsTenant.with_tenant(project) do
          expect { use_case.call }.to raise_error(Pundit::NotAuthorizedError)
        end
      end
    end

    context "editor の場合" do
      let(:editor_user) { create(:user) }
      let(:editor_membership) { create(:project_membership, user: editor_user, project: project, role: "editor") }
      let!(:editor_member) { create(:member, project: project, user: editor_user) }

      it "正常にアクセスできる" do
        ActsAsTenant.with_tenant(project) do
          result = described_class.new(
            member: editor_membership,
            project: project,
            form: form,
            member_id: target_member.id
          ).call
          expect(result).to be_a(ServiceAgreement)
        end
      end
    end
  end
end
