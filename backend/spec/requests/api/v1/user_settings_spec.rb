require "rails_helper"

RSpec.describe "GET /api/v1/user_settings", type: :request do
  subject(:request) { get "/api/v1/user_settings", headers: auth_headers, as: :json }

  let(:user) { create(:user) }

  before do
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => user.firebase_uid })
  end

  def auth_headers
    { "Authorization" => "Bearer fake_token" }
  end

  describe "正常系" do
    before { create(:user_setting, user: user) }

    it "200 OK でスキーマに準拠したレスポンスを返す" do
      request
      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end
end

RSpec.describe "PATCH /api/v1/user_settings", type: :request do
  subject(:request) { patch "/api/v1/user_settings", params: params, headers: auth_headers, as: :json }

  let(:user) { create(:user) }
  let(:params) { base_params }

  let(:base_params) do
    { theme: "sakura" }
  end

  before do
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => user.firebase_uid })
  end

  def auth_headers
    { "Authorization" => "Bearer fake_token" }
  end

  describe "正常系" do
    it "200 OK でスキーマに準拠したレスポンスを返す" do
      request
      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end

  describe "異常系" do
    context "無効なテーマキーの場合" do
      let(:params) { { theme: "invalid_theme" } }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end
  end
end
