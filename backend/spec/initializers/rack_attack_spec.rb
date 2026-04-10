require "rails_helper"

RSpec.describe "Rack::Attack", type: :request do
  before do
    Rack::Attack.enabled = true
    Rack::Attack.cache.store = ActiveSupport::Cache::MemoryStore.new
  end

  after do
    Rack::Attack.enabled = false
    Rack::Attack.cache.store = Rails.cache
  end

  describe "health_check safelist" do
    it "throttle 対象外である" do
      25.times { get "/health_check" }

      expect(response).to have_http_status(:ok)
    end
  end

  describe "auth_throttle" do
    it "認証エンドポイントに 20req/min を超えるとき 429 を返す" do
      21.times { get "/api/v1/auth/me" }

      expect(response).to have_http_status(:too_many_requests)
      body = response.parsed_body
      expect(body["type"]).to eq "https://example.com/errors/too_many_requests"
      expect(body["title"]).to be_present
      expect(body["status"]).to eq 429
      expect(body["detail"]).to be_present
    end
  end

  describe "api_throttle" do
    it "全 API エンドポイントに 300req/min を超えるとき 429 を返す" do
      301.times { get "/api/v1/auth/me" }

      expect(response).to have_http_status(:too_many_requests)
    end
  end
end
