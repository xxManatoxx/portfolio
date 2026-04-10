require "rails_helper"

RSpec.describe V1::Dashboards::SummaryUseCase do
  include_context "project_setup"

  let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

  describe "#call" do
    it "viewer 以上で実行可能で、DashboardSummaryQuery の結果を返すこと" do
      ActsAsTenant.with_tenant(project) do
        use_case = described_class.new(member: membership, project: project)
        result = use_case.call

        expect(result).to be_a(DashboardSummary)
      end
    end
  end
end
