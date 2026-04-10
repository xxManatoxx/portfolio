RSpec.shared_examples "an_isolated_resource" do
  context "別テナントのリソースにアクセスした場合" do
    let(:other_project) { create(:project) }

    it "404 Not Found を返す" do
      request
      expect(response).to have_http_status(:not_found)
      expect(response).to conform_response_schema(404)
    end
  end
end
