class AuthenticatedBaseUseCase
  include Pundit::Authorization

  attr_reader :user

  def initialize(user:)
    @user = user
    @_pundit_policy_authorized = false
  end

  def call(...)
    result = execute(...)
    raise Pundit::AuthorizationNotPerformedError unless @_pundit_policy_authorized

    result
  end

  private

  def pundit_user
    @user
  end

  def execute(*)
    raise NotImplementedError, "#{self.class}#execute must be implemented"
  end
end
