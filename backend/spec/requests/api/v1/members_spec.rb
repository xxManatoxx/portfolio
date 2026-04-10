require "rails_helper"

RSpec.describe "GET /api/v1/members", :authenticated_project, type: :request do
  subject(:request) { get "/api/v1/members", headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user, name: "山田太郎", role: "admin") }

  before { member }

  describe "正常系" do
    it "200 OK でスキーマに準拠したメンバー一覧を返す" do
      request
      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end
end

RSpec.describe "POST /api/v1/members", :authenticated_project, type: :request do
  subject(:request) { post "/api/v1/members", params: params, headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user) }
  let(:params) { base_params }

  let(:base_params) do
    { name: "新しいメンバー", role: "editor" }
  end

  before { member }

  describe "正常系" do
    it "201 を返し Member を作成し ActivityLog を記録する" do
      expect { request }
        .to change(Member, :count).by(1)
        .and change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response).to conform_schema(201)
    end
  end

  describe "異常系" do
    context "名前が空の場合" do
      let(:params) { base_params.merge(name: "") }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end

    context "名前が51文字以上の場合" do
      let(:params) { base_params.merge(name: "a" * 51) }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end
  end
end

RSpec.describe "PATCH /api/v1/members/:id", :authenticated_project, type: :request do
  subject(:request) { patch "/api/v1/members/#{target_id}", params: params, headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user, name: "山田太郎", role: "admin") }
  let(:target_id) { member.id }
  let(:params) { { name: "更新太郎", role: "viewer" } }

  before { member }

  describe "正常系" do
    it "200 OK を返し ActivityLog を記録する" do
      expect { request }
        .to change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end

  describe "異常系" do
    context "存在しない ID を指定した場合" do
      let(:target_id) { "00000000-0000-0000-0000-000000000000" }

      it "404 Not Found を返す" do
        request
        expect(response).to have_http_status(:not_found)
        expect(response).to conform_response_schema(404)
      end
    end
  end
end
