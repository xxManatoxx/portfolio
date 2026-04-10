module Api
  module V1
    class MembersController < ApplicationController
      def index
        members = ::V1::Members::IndexUseCase.new(
          member: pundit_user,
          project: project
        ).call

        render json: { members: ::V1::MemberSerializer.new(members).serializable_hash }
      end

      def create
        form = ::V1::CreateMemberForm.new(params)
        return unless validate_form!(form)

        new_member = ::V1::Members::CreateUseCase.new(
          member: pundit_user,
          project: project,
          form: form
        ).call

        render json: ::V1::MemberSerializer.new(new_member).serialize, status: :created
      end

      def update
        form = ::V1::UpdateMemberForm.new(params)
        return unless validate_form!(form)

        updated_member = ::V1::Members::UpdateUseCase.new(
          member: pundit_user,
          project: project,
          form: form,
          member_id: params[:id]
        ).call

        render json: ::V1::MemberSerializer.new(updated_member).serialize
      end
    end
  end
end
