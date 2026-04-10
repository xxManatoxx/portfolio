module V1
  module Dashboards
    class SummaryUseCase < PrivateBaseUseCase
      private

      def execute
        authorize :dashboard, :summary?

        DashboardSummaryQuery.new(project: project).call
      end
    end
  end
end
