require "rails_helper"

RSpec.describe V1::ServiceAgreements::UpdateUseCase do
  include_context "project_setup"

  let(:target_member) { create(:member, project: project, name: "アルバイト太郎") }
  let!(:service_agreement) do
    ActsAsTenant.with_tenant(project) do
      create(:service_agreement, project: project, member: target_member, base_unit_rate: 1000)
    end
  end

  let(:form) do
    V1::ServiceAgreementForm.new(
      base_unit_rate: 1500,
      fixed_overhead_allowance: 800,
      fixed_overhead_allowance_unit: "daily",
      closing_day: 20,
      settlement_day: 10,
      settlement_offset_months: 1
    )
  end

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
      it "ServiceAgreement の件数は変わらない" do
        expect { result }.not_to change(ServiceAgreement, :count)
      end

      it "ActivityLog を 1 件記録する" do
        expect { result }.to change(ActivityLog, :count).by(1)
      end

      it "ServiceAgreement の属性が更新される" do
        updated = result
        expect(updated.base_unit_rate).to eq 1500
        expect(updated.fixed_overhead_allowance).to eq 800
        expect(updated.closing_day).to eq 20
        expect(updated.settlement_day).to eq 10
      end

      it "ActivityLog に action=update、target_type=ServiceAgreement が記録される" do
        result
        log = ActivityLog.find_by!(target_type: "ServiceAgreement", action: "update")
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
