class ResourceEntryPolicy < ApplicationPolicy
  def index? = viewer_or_above?
end
