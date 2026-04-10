RSpec.shared_context "project_setup" do
  let(:project) { create(:project) }
  let(:user) { create(:user) }
  let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }
  let(:member) { create(:member, project: project, user: user) }

  before do
    membership
    member
  end
end

RSpec.configure do |config|
  config.include_context "project_setup", project_setup: true
end
