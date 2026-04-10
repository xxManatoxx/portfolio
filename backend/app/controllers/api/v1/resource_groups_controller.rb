module Api
  module V1
    class ResourceGroupsController < ApplicationController
      def show
        group = ::V1::ResourceGroups::ShowUseCase.new(
          member: pundit_user,
          project: project,
          group_id: params[:id]
        ).call

        render json: ::V1::ResourceGroupSerializer.new(group).serialize
      end

      def create
        form = ::V1::ResourceGroupForm.new(params)
        return unless validate_form!(form)

        group = ::V1::ResourceGroups::CreateUseCase.new(
          member: pundit_user,
          project: project,
          form: form
        ).call

        render json: ::V1::ResourceGroupSerializer.new(group).serialize, status: :created
      end

      def update
        form = ::V1::ResourceGroupForm.new(params)
        return unless validate_form!(form)

        group = ::V1::ResourceGroups::UpdateUseCase.new(
          member: pundit_user,
          project: project,
          form: form,
          group_id: params[:id]
        ).call

        render json: ::V1::ResourceGroupSerializer.new(group).serialize
      end

      def destroy
        ::V1::ResourceGroups::DestroyUseCase.new(
          member: pundit_user,
          project: project,
          group_id: params[:id]
        ).call

        head :no_content
      end
    end
  end
end
