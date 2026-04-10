require "rails_helper"

RSpec.describe DashboardPolicy do
  include_context "project_setup"

  describe "#summary?" do
    subject(:result) { described_class.new(membership, :dashboard) }

    context "admin の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

      it { is_expected.to be_summary }
    end

    context "editor の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

      it { is_expected.to be_summary }
    end

    context "viewer の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

      it { is_expected.to be_summary }
    end

    context "membership が nil の場合" do
      let(:membership) { nil }

      it { is_expected.not_to be_summary }
    end
  end
end
