require "rails_helper"

# テスト専用ダミーコントローラー（認証・認可の基盤テスト用）
class DummyController < ApplicationController
  def index
    render json: { ok: true }, status: :ok
  end
end

RSpec.describe "ApplicationController", type: :request do
  before(:all) do
    Rails.application.routes.draw do
      get "/dummy", to: "dummy#index"
    end
  end

  after(:all) do
    Rails.application.reload_routes!
  end

  let(:user) { create(:user) }
  let(:project) { create(:project) }
  let(:membership) { create(:project_membership, user: user, project: project, role: "admin") }

  before do
    membership
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => user.firebase_uid })
  end

  def auth_headers
    { "Authorization" => "Bearer fake_token", "X-Project-Id" => project.id }
  end

  describe "authenticate_user!" do
    context "Authorization ヘッダーがない場合" do
      it "401 を返す" do
        get "/dummy", headers: { "X-Project-Id" => project.id }
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "JWT が無効な場合" do
      before do
        allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return(nil)
      end

      it "401 を返す" do
        get "/dummy", headers: auth_headers
        expect(response).to have_http_status(:unauthorized)
      end
    end

    context "firebase_uid に対応する User が存在しない場合" do
      before do
        allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => "unknown_uid" })
      end

      it "401 を返す" do
        get "/dummy", headers: auth_headers
        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe "set_project!" do
    context "X-Project-Id ヘッダーがない場合" do
      it "403 を返す" do
        get "/dummy", headers: { "Authorization" => "Bearer fake_token" }
        expect(response).to have_http_status(:forbidden)
      end
    end

    context "他テナントの project_id を指定した場合" do
      let(:other_project) { create(:project) }

      it "403 を返す" do
        get "/dummy", headers: { "Authorization" => "Bearer fake_token", "X-Project-Id" => other_project.id }
        expect(response).to have_http_status(:forbidden)
      end
    end

    context "正常な認証・認可の場合" do
      it "200 を返す" do
        get "/dummy", headers: auth_headers
        expect(response).to have_http_status(:ok)
      end
    end
  end
end
