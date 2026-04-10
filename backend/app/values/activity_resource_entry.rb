class ActivityResourceEntry
  attr_reader :actor_name, :action, :target_type, :target_id, :summary

  def initialize(actor_name:, action:, target_type:, target_id:, summary:)
    @actor_name = actor_name
    @action = action
    @target_type = target_type
    @target_id = target_id
    @summary = summary
    freeze
  end

  def to_attributes
    {
      actor_name: actor_name,
      action: action,
      target_type: target_type,
      target_id: target_id,
      summary: summary
    }
  end
end
