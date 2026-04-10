require "rails_helper"

RSpec.describe V1::Members::IndexUseCase do
  include_context "project_setup"

  let!(:member_a) { create(:member, project: project, name: "メンバーA") }
  let!(:member_b) { create(:member, project: project, name: "メンバーB") }

  describe "#call" do
    subject(:result) do
      ActsAsTenant.with_tenant(project) do
        described_class.new(member: membership, project: project).call
      end
    end

    context "正常系" do
      it "project に属する Member 一覧を返す" do
        expect(result).to contain_exactly(member, member_a, member_b)
      end

      it "他の project の Member は含まれない" do
        other_project = create(:project)
        ActsAsTenant.with_tenant(other_project) do
          create(:member, project: other_project, name: "他Project Dashboardメンバー")
        end

        expect(result).to contain_exactly(member, member_a, member_b)
      end
    end
  end

  describe "認可" do
    context "viewer の場合" do
      let(:viewer_user) { create(:user) }
      let(:viewer_membership) { create(:project_membership, user: viewer_user, project: project, role: "viewer") }

      it "正常にアクセスできる" do
        ActsAsTenant.with_tenant(project) do
          result = described_class.new(member: viewer_membership, project: project).call
          expect(result).to contain_exactly(member, member_a, member_b)
        end
      end
    end
  end
end
