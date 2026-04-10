class ProjectPolicy < ApplicationPolicy
  def update? = editor_or_above?
end
