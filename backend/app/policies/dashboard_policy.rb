class DashboardPolicy < ApplicationPolicy
  def summary? = viewer_or_above?
end
