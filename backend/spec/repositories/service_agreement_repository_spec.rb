require "rails_helper"

RSpec.describe ServiceAgreementRepository do
  include_context "project_setup"

  let(:repo) { described_class.new(project: project) }

  let(:member) do
    ActsAsTenant.with_tenant(project) do
      create(:member, project: project)
    end
  end

  let(:service_agreement) do
    ActsAsTenant.with_tenant(project) do
      create(:service_agreement, project: project, member: member)
    end
  end

  describe "#find_for_member!" do
    context "service_agreement が存在する場合" do
      subject(:result) { repo.find_for_member!(member.id) }

      before { service_agreement }

      it "該当する service_agreement を返すこと" do
        ActsAsTenant.with_tenant(project) do
          expect(result).to eq service_agreement
        end
      end
    end

    context "service_agreement が存在しない場合" do
      subject(:result) { repo.find_for_member!(member.id) }

      it "ActiveRecord::RecordNotFound が発生すること" do
        ActsAsTenant.with_tenant(project) do
          expect { result }.to raise_error(ActiveRecord::RecordNotFound)
        end
      end
    end
  end

  describe "#build" do
    subject(:result) do
      repo.build(member: member, base_unit_rate: 1200, closing_day: 15, settlement_day: 25, settlement_offset_months: 1)
    end

    it "未保存の ServiceAgreement を返す" do
      ActsAsTenant.with_tenant(project) do
        expect(result).to be_a(ServiceAgreement)
        expect(result).not_to be_persisted
        expect(result.project).to eq project
        expect(result.member).to eq member
        expect(result.base_unit_rate).to eq 1200
      end
    end
  end

  describe "#persist" do
    context "新規 service_agreement の場合" do
      subject(:result) do
        new_contract = ServiceAgreement.new(
          project: project,
          member: member,
          base_unit_rate: 1200,
          closing_day: 15,
          settlement_day: 25,
          settlement_offset_months: 1
        )
        repo.persist(new_contract)
      end

      it "service_agreement を保存すること" do
        ActsAsTenant.with_tenant(project) do
          expect { result }.to change(ServiceAgreement, :count).by(1)
          expect(result).to be_persisted
          expect(result.base_unit_rate).to eq 1200
        end
      end
    end

    context "既存 service_agreement の更新の場合" do
      subject(:result) do
        service_agreement.base_unit_rate = 1500
        repo.persist(service_agreement)
      end

      it "service_agreement を更新すること" do
        service_agreement
        ActsAsTenant.with_tenant(project) do
          expect { result }.not_to change(ServiceAgreement, :count)
          expect(result.base_unit_rate).to eq 1500
        end
      end
    end
  end

  describe "テナント分離" do
    let(:other_project) { create(:project) }
    let(:other_member) do
      ActsAsTenant.with_tenant(other_project) do
        create(:member, project: other_project)
      end
    end
    let!(:other_contract) do
      ActsAsTenant.with_tenant(other_project) do
        create(:service_agreement, project: other_project, member: other_member)
      end
    end

    it "他テナントの service_agreement にアクセスできないこと" do
      ActsAsTenant.with_tenant(project) do
        expect { repo.find_for_member!(other_member.id) }
          .to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
