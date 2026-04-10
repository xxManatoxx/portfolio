module ActivityLoggable
  private

  def record_activity_log(action:, target_type:, target_id:, summary:)
    member_repo = MemberRepository.new(project: project)
    actor = member_repo.lookup_by_user(member.user)

    activity_resource_entry = ActivityResourceEntry.new(
      actor_name: actor&.name || "システム",
      action: action,
      target_type: target_type,
      target_id: target_id,
      summary: summary
    )

    ActivityLogRepository.new(project: project).build_and_persist(attributes: activity_resource_entry.to_attributes)
  end
end
