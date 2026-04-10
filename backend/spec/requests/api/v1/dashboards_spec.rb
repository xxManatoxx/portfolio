require "rails_helper"

RSpec.describe "GET /api/v1/dashboard/summary", :authenticated_project, type: :request do
  subject(:request) { get "/api/v1/dashboard/summary", headers: auth_headers, as: :json }

  let(:member) { create(:member, project: project, user: user) }
  let(:resource_group) { create(:resource_group, project: project) }

  before { member }

  describe "正常系" do
    context "ResourceEntryが存在する場合" do
      let(:allocation_category) do
        create(:category, project: project, name: "Consumables Outflow", item_type: "allocation")
      end
      let(:supply_category) { create(:category, project: project, name: "Main Revenue", item_type: "supply") }

      before do
        create(:resource_entry, project: project, resource_group: resource_group, category: supply_category,
                                item_type: "supply", value: 350_000,
                                entry_date: Date.current.beginning_of_month, status: "committed")
        create(:resource_entry, project: project, resource_group: resource_group, category: allocation_category,
                                item_type: "allocation", value: 45_000,
                                entry_date: Date.current.beginning_of_month, status: "planned")
      end

      it "200 OK でスキーマに準拠した集計データを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end

    context "ResourceEntryが0件の場合" do
      it "200 OK でスキーマに準拠したレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end
  end

  describe "異常系" do
    context "認証なしの場合" do
      it "401 Unauthorized を返す" do
        get "/api/v1/dashboard/summary", as: :json
        expect(response).to have_http_status(:unauthorized)
        expect(response).to conform_response_schema(401)
      end
    end
  end
end
