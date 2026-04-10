require "rails_helper"

RSpec.describe ResourceGroupPolicy do
  subject { described_class.new(membership, resource_group) }

  include_context "project_setup"

  let(:resource_group) { create(:resource_group, project: project) }

  context "admin ロールの場合" do
    let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

    it { is_expected.to be_show }
    it { is_expected.to be_create }
    it { is_expected.to be_update }
    it { is_expected.to be_destroy }
  end

  context "editor ロールの場合" do
    let(:membership) { create(:project_membership, user: user, project: project, role: "editor") }

    it { is_expected.to be_show }
    it { is_expected.to be_create }
    it { is_expected.to be_update }
    it { is_expected.not_to be_destroy }
  end

  context "viewer ロールの場合" do
    let(:membership) { create(:project_membership, user: user, project: project, role: "viewer") }

    it { is_expected.to be_show }
    it { is_expected.not_to be_create }
    it { is_expected.not_to be_update }
    it { is_expected.not_to be_destroy }
  end
end
