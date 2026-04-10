require "rails_helper"

RSpec.describe ResourceEntryPolicy do
  subject { described_class.new(membership, ResourceEntry) }

  include_context "project_setup"

  describe "#index?" do
    context "admin の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

      it { is_expected.to be_index }
    end

    context "editor の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

      it { is_expected.to be_index }
    end

    context "viewer の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

      it { is_expected.to be_index }
    end

    context "membership が nil の場合" do
      let(:membership) { nil }

      it { is_expected.not_to be_index }
    end
  end
end
