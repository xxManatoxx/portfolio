require "rails_helper"

RSpec.describe ServiceAgreementPolicy do
  include_context "project_setup"

  let(:service_agreement) { create(:service_agreement, project: project, member: member) }

  describe "#show?" do
    subject(:result) { described_class.new(membership, service_agreement) }

    context "admin の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

      it { is_expected.to be_show }
    end

    context "editor の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

      it { is_expected.to be_show }
    end

    context "viewer の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

      it { is_expected.to be_show }
    end

    context "membership が nil の場合" do
      let(:membership) { nil }

      it { is_expected.not_to be_show }
    end
  end

  describe "#create?" do
    subject(:result) { described_class.new(membership, service_agreement) }

    context "admin の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

      it { is_expected.to be_create }
    end

    context "editor の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

      it { is_expected.to be_create }
    end

    context "viewer の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

      it { is_expected.not_to be_create }
    end

    context "membership が nil の場合" do
      let(:membership) { nil }

      it { is_expected.not_to be_create }
    end
  end

  describe "#update?" do
    subject(:result) { described_class.new(membership, service_agreement) }

    context "admin の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

      it { is_expected.to be_update }
    end

    context "editor の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

      it { is_expected.to be_update }
    end

    context "viewer の場合" do
      let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

      it { is_expected.not_to be_update }
    end

    context "membership が nil の場合" do
      let(:membership) { nil }

      it { is_expected.not_to be_update }
    end
  end
end
