class ApplicationPolicy
  attr_reader :membership, :record

  # Pundit は pundit_user を第1引数として渡す。
  # 本プロジェクトでは ProjectMembership を渡し、Project Dashboard単位のロール判定を行う。
  def initialize(membership, record)
    @membership = membership
    @record = record
  end

  def index? = false
  def show? = false
  def create? = false
  def update? = false
  def destroy? = false

  private

  delegate :admin?, :editor?, :viewer?, to: :membership, allow_nil: true

  def editor_or_above? = admin? || editor?
  def viewer_or_above? = admin? || editor? || viewer?
end
