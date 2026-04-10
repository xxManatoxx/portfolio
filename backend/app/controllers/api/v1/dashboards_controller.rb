module Api
  module V1
    class DashboardsController < ApplicationController
      def summary
        result = ::V1::Dashboards::SummaryUseCase.new(
          member: pundit_user,
          project: project
        ).call

        render json: ::V1::DashboardSummarySerializer.new(result).serialize
      end
    end
  end
end
