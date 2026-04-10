require "rails_helper"

RSpec.describe "PATCH /api/v1/projects/current", :authenticated_project, type: :request do
  subject(:request) { patch "/api/v1/projects/current", params: params, headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user) }
  let(:params) { base_params }

  let(:base_params) do
    { name: "更新されたProject Dashboard" }
  end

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
    context "Resource Plan Nameが空の場合" do
      let(:params) { base_params.merge(name: "") }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end

    context "Resource Plan Nameが51文字以上の場合" do
      let(:params) { base_params.merge(name: "a" * 51) }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end
  end
end
