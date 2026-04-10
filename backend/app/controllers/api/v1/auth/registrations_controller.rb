module Api
  module V1
    module Auth
      class RegistrationsController < ApplicationController
        include TenantOptional

        skip_before_action :authenticate_user!
        skip_before_action :set_project!
        before_action :verify_jwt!

        # GET /api/v1/auth/me
        def me
          result = ::V1::Auth::MeUseCase.new(firebase_uid: @jwt_payload["sub"]).call

          render json: ::V1::AuthResultSerializer.new(result).serialize, status: :ok
        end

        # POST /api/v1/auth/registrations
        def create
          result = ::V1::Auth::RegisterUseCase.new(
            firebase_uid: @jwt_payload["sub"],
            email: @jwt_payload["email"]
          ).call

          status = result.status == "created" ? :created : :ok
          render json: ::V1::AuthResultSerializer.new(result).serialize, status: status
        end
      end
    end
  end
end
