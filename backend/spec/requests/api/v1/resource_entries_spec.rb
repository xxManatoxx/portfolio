require "rails_helper"

RSpec.describe "GET /api/v1/resource-entries", :authenticated_project, type: :request do
  subject(:request) { get "/api/v1/resource-entries", params: params, headers: auth_headers }

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:supply_category) { create(:category, project: project, item_type: "supply") }
  let(:member) { create(:member, project: project, user: user) }
  let(:resource_group) { create(:resource_group, project: project) }
  let(:params) { {} }

  let!(:allocation_item) do
    create(:resource_entry,
           project: project,
           resource_group: resource_group,
           category: category,
           item_type: "allocation",
           name: "食料品",
           value: 3000,
           entry_date: Date.current.beginning_of_month + 1,
           effective_date: Date.current.beginning_of_month + 1,
           status: "planned")
  end

  let!(:supply_item) do
    create(:resource_entry,
           project: project,
           resource_group: resource_group,
           category: supply_category,
           item_type: "supply",
           name: "Main Revenue",
           value: 300_000,
           entry_date: Date.current.beginning_of_month + 9,
           effective_date: Date.current.beginning_of_month + 9,
           status: "committed")
  end

  before { member }

  describe "正常系" do
    it "200 OK でスキーマに準拠したResourceEntry一覧を返す" do
      request
      expect(response).to have_http_status(:ok)
      expect(response).to conform_schema(200)
    end

    context "month フィルタ" do
      let(:params) { { month: Date.current.strftime("%Y-%m") } }

      it "200 OK でスキーマに準拠したレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end

    context "item_type フィルタ" do
      let(:params) { { item_type: "supply" } }

      it "200 OK でスキーマに準拠したレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end

    context "sort パラメータ" do
      let(:params) { { sort: "value_desc" } }

      it "200 OK でスキーマに準拠したレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end

    context "ページネーション" do
      let(:params) { { per_page: 1, page: 1 } }

      it "200 OK でスキーマに準拠したレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end

    context "ResourceEntryが 0 件の場合" do
      before do
        ResourceEntry.delete_all
        ResourceGroup.delete_all
      end

      it "200 OK でスキーマに準拠した空のレスポンスを返す" do
        request
        expect(response).to have_http_status(:ok)
        expect(response).to conform_schema(200)
      end
    end
  end

  describe "異常系" do
    context "不正な sort パラメータの場合" do
      let(:params) { { sort: "invalid" } }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end

    context "不正な item_type の場合" do
      let(:params) { { item_type: "invalid" } }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end

    context "認証なしの場合" do
      it "401 を返す" do
        get "/api/v1/resource-entries"
        expect(response).to have_http_status(:unauthorized)
        expect(response).to conform_response_schema(401)
      end
    end
  end
end
