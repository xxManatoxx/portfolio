class DashboardSummaryQuery
  def initialize(project:, today: Date.current)
    @project = project
    @today = today
  end

  def call
    base = @project.resource_entries.active
    current_flow = build_monthly_flow(base, current_month_range)
    next_flow = build_monthly_flow(base, next_month_range)

    build_summary(base, current_flow, next_flow)
  end

  private

  def build_summary(base, current_flow, next_flow)
    DashboardSummary.new(
      current_month_outlook: build_outlook(current_flow),
      next_month_outlook: build_outlook(next_flow),
      current_month_balance_outlook: base.for_period(current_month_range).net_value,
      balance_outlook_through_next_month: base.for_period(current_and_next_month_range).net_value,
      yearly_outlook: base.for_period(year_range).net_value,
      current_month_flow: current_flow,
      pending_check_count: pending_check_count(base),
      category_allocations: build_category_allocations(base, current_month_range)
    )
  end

  def build_outlook(flow)
    Outlook.new(supply: flow.supply, allocation: flow.allocation)
  end

  def build_monthly_flow(base, range)
    scoped = base.for_period(range)
    MonthlyFlow.new(
      supply: scoped.by_type("supply").sum_value,
      allocation: scoped.by_type("allocation").sum_value
    )
  end

  def build_category_allocations(base, range)
    base.for_period(range)
        .by_type("allocation")
        .left_joins(:category)
        .group("categories.id", "categories.name")
        .order(Arel.sql("SUM(resource_entries.value) DESC"))
        .pluck("categories.id", "categories.name", Arel.sql("SUM(resource_entries.value)"))
        .map do |category_id, category_name, total_value|
          CategoryOutflowSummary.new(
            category_id: category_id,
            category_name: category_name || "未分類",
            total_value: total_value
          )
        end
  end

  def current_month_range
    @current_month_range ||= @today.all_month
  end

  def next_month_range
    @next_month_range ||= begin
      next_month = @today.next_month
      next_month.all_month
    end
  end

  def current_and_next_month_range
    @current_and_next_month_range ||= @today.beginning_of_month..@today.next_month.end_of_month
  end

  def year_range
    @year_range ||= @today.all_year
  end

  def pending_check_count(base)
    base.where(status: "planned").where(effective_date: ...@today).count
  end
end
