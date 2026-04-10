module Api
  module V1
    class ProjectsController < ApplicationController
      def current
        form = ::V1::ProjectForm.new(params)
        return unless validate_form!(form)

        updated_project = ::V1::Projects::UpdateUseCase.new(
          member: pundit_user,
          project: project,
          form: form
        ).call

        render json: ::V1::ProjectSerializer.new(updated_project).serialize
      end
    end
  end
end
