class PrivateBaseUseCase
  include Pundit::Authorization

  attr_reader :member, :project

  def initialize(member:, project:)
    @member = member
    @project = project
    @_pundit_policy_authorized = false
  end

  def call(...)
    result = execute(...)
    raise Pundit::AuthorizationNotPerformedError unless @_pundit_policy_authorized

    result
  end

  private

  # Pundit は pundit_user を認可の第1引数として使用する
  def pundit_user
    @member
  end

  def execute(*)
    raise NotImplementedError, "#{self.class}#execute must be implemented"
  end
end
