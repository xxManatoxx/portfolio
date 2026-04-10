module Api
  module V1
    class UserSettingsController < ApplicationController
      include TenantOptional

      skip_before_action :set_project!

      def show
        setting = ::V1::UserSettings::ShowUseCase.new(user: @current_user).call

        render json: ::V1::UserSettingsSerializer.new(setting).serialize
      end

      def update
        form = ::V1::UserSettingsForm.new(params)
        return unless validate_form!(form)

        setting = ::V1::UserSettings::UpdateUseCase.new(
          user: @current_user,
          form: form
        ).call

        render json: ::V1::UserSettingsSerializer.new(setting).serialize
      end
    end
  end
end
