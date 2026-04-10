require "rails_helper"

RSpec.describe "POST /api/v1/resource-groups", :authenticated_project, type: :request do
  subject(:request) { post "/api/v1/resource-groups", params: params, headers: auth_headers, as: :json }

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:member) { create(:member, project: project, user: user) }
  let(:params) { base_params }

  let(:base_params) do
    {
      name: "食料品",
      items: [
        {
          item_type: "allocation",
          value: 3000,
          category_id: category.id,
          entry_date: "2026-04-01",
          status: "planned"
        }
      ]
    }
  end

  before { member }

  describe "正常系" do
    it "201 を返し ResourceGroup と ResourceEntry が作成される" do
      expect { request }
        .to change(ResourceGroup, :count).by(1)
        .and change(ResourceEntry, :count).by(1)
        .and change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response).to conform_schema(201)
    end
  end

  describe "異常系" do
    context "バリデーションエラーがある場合" do
      let(:params) { base_params.merge(items: [base_params[:items].first.merge(value: 0)]) }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end
  end
end

RSpec.describe "GET /api/v1/resource-groups/:id", :authenticated_project, type: :request do
  subject(:request) { get "/api/v1/resource-groups/#{target_id}", headers: auth_headers, as: :json }

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:member) { create(:member, project: project, user: user) }
  let(:resource_group) { create(:resource_group, project: project, name: "食料品") }
  let!(:resource_entry) do
    create(:resource_entry,
           project: project,
           resource_group: resource_group,
           category: category,
           item_type: "allocation",
           name: "食料品",
           value: 3000,
           entry_date: "2026-04-01",
           status: "planned")
  end
  let(:target_id) { resource_group.id }

  before { member }

  describe "正常系" do
    it "200 OK でスキーマに準拠したレスポンスを返す" do
      request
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

    it_behaves_like "an_isolated_resource" do
      let(:target_id) do
        ActsAsTenant.with_tenant(other_project) do
          create(:resource_group, project: other_project).id
        end
      end
    end
  end
end

RSpec.describe "PATCH /api/v1/resource-groups/:id", :authenticated_project, type: :request do
  subject(:request) { patch "/api/v1/resource-groups/#{target_id}", params: params, headers: auth_headers, as: :json }

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:new_category) { create(:category, project: project, item_type: "allocation") }
  let(:member) { create(:member, project: project, user: user) }
  let(:resource_group) { create(:resource_group, project: project, name: "食料品") }
  let!(:resource_entry) do
    create(:resource_entry,
           project: project,
           resource_group: resource_group,
           category: category,
           item_type: "allocation",
           name: "食料品",
           value: 3000,
           entry_date: "2026-04-01",
           status: "planned")
  end
  let(:target_id) { resource_group.id }
  let(:params) { base_params }

  let(:base_params) do
    {
      name: "食料品（更新）",
      items: [
        {
          item_type: "allocation",
          value: 5000,
          category_id: new_category.id,
          entry_date: "2026-04-01",
          status: "committed"
        }
      ]
    }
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
    context "バリデーションエラーがある場合" do
      let(:params) { base_params.merge(name: "") }

      it "422 を返す" do
        request
        expect(response).to have_http_status(:unprocessable_content)
        expect(response).to conform_response_schema(422)
      end
    end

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

RSpec.describe "DELETE /api/v1/resource-groups/:id", :authenticated_project, type: :request do
  subject(:request) { delete "/api/v1/resource-groups/#{target_id}", headers: auth_headers, as: :json }

  let(:category) { create(:category, project: project, item_type: "allocation") }
  let(:member) { create(:member, project: project, user: user) }
  let(:resource_group) { create(:resource_group, project: project, name: "食料品") }
  let!(:resource_entry) do
    create(:resource_entry,
           project: project,
           resource_group: resource_group,
           category: category,
           item_type: "allocation",
           name: "食料品",
           value: 3000,
           entry_date: "2026-04-01",
           status: "planned")
  end
  let(:target_id) { resource_group.id }

  before { member }

  describe "正常系" do
    it "204 を返し ResourceGroup と配下の ResourceEntry を削除し ActivityLog を記録する" do
      expect { request }
        .to change(ResourceGroup, :count).by(-1)
        .and change(ResourceEntry, :count).by(-1)
        .and change(ActivityLog, :count).by(1)

      expect(response).to have_http_status(:no_content)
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
