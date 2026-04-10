module Api
  module V1
    class ResourceEntriesController < ApplicationController
      def index
        form = ::V1::ResourceEntrySearchForm.new(params)
        return unless validate_form!(form)

        result = ::V1::ResourceEntries::IndexUseCase.new(
          member: pundit_user,
          project: project,
          form: form
        ).call

        render json: {
          items: ::V1::ResourceEntrySummarySerializer.new(result[:items]).serializable_hash,
          meta: pagination_meta(result[:pagy])
        }
      end

      private

      def pagination_meta(pagy)
        {
          current_page: pagy.page,
          per_page: pagy.limit,
          total_count: pagy.count,
          total_pages: pagy.pages
        }
      end
    end
  end
end
