require "rails_helper"

RSpec.describe "GET /api/v1/members/:member_id/service_agreement", :authenticated_project, type: :request do
  subject(:request) { get "/api/v1/members/#{member.id}/service_agreement", headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user) }

  before { member }

  describe "正常系" do
    before do
      ActsAsTenant.with_tenant(project) do
        create(:service_agreement, project: project, member: member)
      end
    end

    it "200 OK でスキーマに準拠したレスポンスを返す" do
      request
      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end

  describe "異常系" do
    context "勤務条件が未設定の場合" do
      it "404 Not Found を返す" do
        request
        expect(response).to have_http_status(:not_found)
        expect(response).to conform_response_schema(404)
      end
    end
  end
end

RSpec.describe "POST /api/v1/members/:member_id/service_agreement", :authenticated_project, type: :request do
  subject(:request) do
    post "/api/v1/members/#{member.id}/service_agreement", params: params, headers: auth_headers, as: :json
  end

  let(:member) { create(:member, project: project, user: user) }
  let(:params) { base_params }

  let(:base_params) do
    {
      base_unit_rate: 1050,
      fixed_overhead_allowance: 500,
      fixed_overhead_allowance_unit: "daily",
      closing_day: 15,
      settlement_day: 25,
      settlement_offset_months: 1
    }
  end

  before { member }

  describe "正常系" do
    it "201 を返し ServiceAgreement を作成し ActivityLog を記録する" do
      expect { request }
        .to change(ServiceAgreement, :count).by(1)
        .and change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response).to conform_schema(201)
    end
  end

  describe "異常系" do
    context "時給が0の場合" do
      let(:params) { base_params.merge(base_unit_rate: 0) }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end
  end
end

RSpec.describe "PATCH /api/v1/members/:member_id/service_agreement", :authenticated_project, type: :request do
  subject(:request) do
    patch "/api/v1/members/#{member.id}/service_agreement", params: params, headers: auth_headers, as: :json
  end

  let(:member) { create(:member, project: project, user: user) }
  let!(:service_agreement) do
    ActsAsTenant.with_tenant(project) do
      create(:service_agreement, project: project, member: member)
    end
  end
  let(:params) { { base_unit_rate: 1200, closing_day: 20, settlement_day: 10, settlement_offset_months: 1 } }

  before { member }

  describe "正常系" do
    it "200 OK を返し ActivityLog を記録する" do
      expect { request }
        .to change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end
  end
end
