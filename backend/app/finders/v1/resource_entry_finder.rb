module V1
  class ResourceEntryFinder
    INCLUDES = [:category, :payment_method, :allocation_tag, :member].freeze

    SORT_OPTIONS = {
      "effective_date_desc" => { effective_date: :desc, created_at: :desc },
      "effective_date_asc" => { effective_date: :asc, created_at: :asc },
      "value_desc" => { value: :desc, effective_date: :desc },
      "value_asc" => { value: :asc, effective_date: :desc }
    }.freeze

    DEFAULT_SORT = "effective_date_desc".freeze

    def initialize(project:)
      @project = project
    end

    def call(params = {})
      @params = params
      scope = @project.resource_entries.includes(INCLUDES)
      scope = apply_month(scope)
      scope = apply_category(scope)
      scope = apply_payment_method(scope)
      scope = apply_allocation_tag(scope)
      scope = apply_item_type(scope)
      scope = apply_status(scope)
      scope = apply_effective_date_before(scope)
      apply_sort(scope)
    end

    private

    attr_reader :params

    def apply_month(scope)
      date = params[:month].present? ? Date.parse("#{params[:month]}-01") : Date.current
      scope.for_period(date.all_month)
    end

    def apply_category(scope)
      return scope if params[:category_id].blank?

      scope.where(category_id: params[:category_id])
    end

    def apply_payment_method(scope)
      return scope if params[:payment_method_id].blank?

      scope.where(payment_method_id: params[:payment_method_id])
    end

    def apply_allocation_tag(scope)
      return scope if params[:allocation_tag_id].blank?

      scope.where(allocation_tag_id: params[:allocation_tag_id])
    end

    def apply_item_type(scope)
      return scope if params[:item_type].blank?

      scope.by_type(params[:item_type])
    end

    def apply_status(scope)
      return scope if params[:status].blank?

      scope.where(status: params[:status])
    end

    def apply_effective_date_before(scope)
      return scope if params[:effective_date_before].blank?

      scope.where(effective_date: ..Date.parse(params[:effective_date_before]))
    end

    def apply_sort(scope)
      order = SORT_OPTIONS[params[:sort]] || SORT_OPTIONS[DEFAULT_SORT]
      scope.order(order)
    end
  end
end
