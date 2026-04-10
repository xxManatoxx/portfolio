module Api
  module V1
    class ServiceAgreementsController < ApplicationController
      def show
        service_agreement = ::V1::ServiceAgreements::ShowUseCase.new(
          member: pundit_user,
          project: project,
          member_id: params[:member_id]
        ).call

        render json: ::V1::ServiceAgreementSerializer.new(service_agreement).serialize
      end

      def create
        form = ::V1::ServiceAgreementForm.new(params)
        return unless validate_form!(form)

        service_agreement = ::V1::ServiceAgreements::CreateUseCase.new(
          member: pundit_user,
          project: project,
          form: form,
          member_id: params[:member_id]
        ).call

        render json: ::V1::ServiceAgreementSerializer.new(service_agreement).serialize, status: :created
      end

      def update
        form = ::V1::ServiceAgreementForm.new(params)
        return unless validate_form!(form)

        service_agreement = ::V1::ServiceAgreements::UpdateUseCase.new(
          member: pundit_user,
          project: project,
          form: form,
          member_id: params[:member_id]
        ).call

        render json: ::V1::ServiceAgreementSerializer.new(service_agreement).serialize
      end
    end
  end
end
