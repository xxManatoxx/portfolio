class ProjectRepository
  attr_reader :project

  def initialize(project:)
    @project = project
  end

  def persist(project_record = project)
    project_record.save!
    project_record
  end
end
