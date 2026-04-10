class ActivityLogRepository
  attr_reader :project

  def initialize(project:)
    @project = project
  end

  def build_and_persist(attributes:)
    activity_log = project.activity_logs.build(**attributes)
    persist(activity_log)
  end

  def persist(activity_log)
    activity_log.save!
    activity_log
  end
end
