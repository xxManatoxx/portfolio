RSpec.shared_context "authenticated_project" do
  include_context "project_setup"

  before do
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => user.firebase_uid })
  end

  def auth_headers
    {
      "Authorization" => "Bearer fake_token",
      "X-Project-Id" => project.id
    }
  end
end

RSpec.configure do |config|
  config.include_context "authenticated_project", authenticated_project: true
end
