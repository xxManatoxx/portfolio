class ApplicationController < ActionController::API
  include ErrorHandling
  include Pundit::Authorization
  include FormValidatable

  before_action :authenticate_user!
  before_action :set_project!

  private

  # JWT 検証のみ。ユーザー取得は行わない（/users/me などで単独利用）
  def verify_jwt!
    token = request.headers["Authorization"]&.split&.last
    return render_error(status: :unauthorized, type_key: "unauthorized") unless token

    @jwt_payload = Shared::FirebaseAuthenticator.verify(token)
    render_error(status: :unauthorized, type_key: "unauthorized") unless @jwt_payload
  end

  # JWT 検証 + users テーブルへのユーザー取得
  def authenticate_user!
    verify_jwt!
    return if performed?

    @current_user = User.find_by(firebase_uid: @jwt_payload["sub"])
    render_error(status: :unauthorized, type_key: "unauthorized") unless @current_user
  end

  def set_project!
    project_id = request.headers["X-Project-Id"]
    return render_error(status: :forbidden, type_key: "forbidden") unless project_id

    project = @current_user.projects.find_by(id: project_id)
    return render_error(status: :forbidden, type_key: "forbidden") unless project

    @current_project_membership = project.project_memberships.find_by(user: @current_user)
    ActsAsTenant.current_tenant = project
  end

  def pundit_user
    @current_project_membership
  end

  def project
    ActsAsTenant.current_tenant
  end

  def current_member
    @current_member ||= project&.members&.find_by(user: @current_user)
  end
end
