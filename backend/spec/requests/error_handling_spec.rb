require "rails_helper"

class ErrorHandlingTestController < ApplicationController
  skip_before_action :set_project!

  def record_not_found
    raise ActiveRecord::RecordNotFound
  end

  def record_invalid
    record = User.new
    record.errors.add(:email, :blank)
    raise ActiveRecord::RecordInvalid, record
  end

  def forbidden
    raise Pundit::NotAuthorizedError
  end

  def success
    render json: { ok: true }, status: :ok
  end
end

RSpec.describe "ErrorHandling", type: :request do
  before(:all) do
    Rails.application.routes.draw do
      get "/error_handling_test/record_not_found", to: "error_handling_test#record_not_found"
      get "/error_handling_test/record_invalid", to: "error_handling_test#record_invalid"
      get "/error_handling_test/forbidden", to: "error_handling_test#forbidden"
      get "/error_handling_test/success", to: "error_handling_test#success"
    end
  end

  after(:all) do
    Rails.application.reload_routes!
  end

  let(:user) { create(:user) }

  before do
    allow(Shared::FirebaseAuthenticator).to receive(:verify).and_return({ "sub" => user.firebase_uid })
  end

  def auth_headers
    { "Authorization" => "Bearer fake_token" }
  end

  describe "ActiveRecord::RecordNotFound の rescue" do
    it "404 を RFC 7807 風のレスポンスで返す" do
      get "/error_handling_test/record_not_found", headers: auth_headers

      expect(response).to have_http_status(:not_found)

      body = response.parsed_body
      expect(body["type"]).to eq("https://example.com/errors/not_found")
      expect(body["title"]).to eq(I18n.t("errors.not_found.title"))
      expect(body["status"]).to eq(404)
      expect(body["detail"]).to eq(I18n.t("errors.not_found.detail"))
    end
  end

  describe "ActiveRecord::RecordInvalid の rescue" do
    it "422 を RFC 7807 風のレスポンスで返し errors 配列を含む" do
      get "/error_handling_test/record_invalid", headers: auth_headers

      expect(response).to have_http_status(:unprocessable_content)

      body = response.parsed_body
      expect(body["type"]).to eq("https://example.com/errors/unprocessable_entity")
      expect(body["title"]).to eq(I18n.t("errors.unprocessable_entity.title"))
      expect(body["status"]).to eq(422)
      expect(body["detail"]).to eq(I18n.t("errors.unprocessable_entity.detail"))
      expect(body["errors"]).to contain_exactly(
        { "field" => "email", "message" => a_kind_of(String) }
      )
    end
  end

  describe "Pundit::NotAuthorizedError の rescue" do
    it "403 を RFC 7807 風のレスポンスで返す" do
      get "/error_handling_test/forbidden", headers: auth_headers

      expect(response).to have_http_status(:forbidden)

      body = response.parsed_body
      expect(body["type"]).to eq("https://example.com/errors/forbidden")
      expect(body["title"]).to eq(I18n.t("errors.forbidden.title"))
      expect(body["status"]).to eq(403)
      expect(body["detail"]).to eq(I18n.t("errors.forbidden.detail"))
    end
  end

  describe "render_error の field_errors オプション" do
    it "field_errors が nil のときは errors キーを含まない" do
      get "/error_handling_test/record_not_found", headers: auth_headers

      body = response.parsed_body
      expect(body).not_to have_key("errors")
    end
  end
end
