module V1
  module ResourceEntries
    class IndexUseCase < PrivateBaseUseCase
      def initialize(member:, project:, form:)
        super(member:, project:)
        @form = form
      end

      private

      def execute
        authorize ResourceEntry, :index?

        relation = V1::ResourceEntryFinder.new(project:).call(@form.to_finder_params)
        pagy_obj = Pagy.new(count: relation.count(:all), page: @form.page, limit: @form.per_page)
        resource_entries = relation.offset(pagy_obj.offset).limit(pagy_obj.limit)

        { pagy: pagy_obj, items: resource_entries }
      end
    end
  end
end
