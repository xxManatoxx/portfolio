require "rails_helper"

RSpec.describe "Auth::Registrations", type: :request do
  before do
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => firebase_uid, "email" => email })
  end

  let(:firebase_uid) { SecureRandom.hex(28) }
  let(:email) { Faker::Internet.email }
  let(:jwt_headers) { { "Authorization" => "Bearer fake_token" } }

  describe "GET /api/v1/auth/me" do
    subject(:request) { get "/api/v1/auth/me", headers: jwt_headers }

    context "登録済みユーザーの場合" do
      before { create(:user, firebase_uid: firebase_uid) }

      it "200 と exist を返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["status"]).to eq "exist"
      end
    end

    context "未登録ユーザーの場合" do
      it "200 と new_user を返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["status"]).to eq "new_user"
      end
    end

    context "JWT がない場合" do
      it "401 を返す" do
        get "/api/v1/auth/me"
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "POST /api/v1/auth/registrations" do
    subject(:request) { post "/api/v1/auth/registrations", headers: jwt_headers }

    context "初回登録の場合" do
      it "201 を返し User が作成される" do
        expect { request }.to change(User, :count).by(1)
        expect(response).to have_http_status(:created)
      end
    end

    context "重複登録の場合" do
      before { create(:user, firebase_uid: firebase_uid) }

      it "200 と exist を返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response.parsed_body["status"]).to eq "exist"
      end
    end

    context "JWT がない場合" do
      it "401 を返す" do
        post "/api/v1/auth/registrations"
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
