class MemberRepository
  attr_reader :project

  def initialize(project:)
    @project = project
  end

  def build(name:, role:)
    project.members.build(name: name, role: role)
  end

  def find(id)
    project.members.find(id)
  end

  def find_with_service_agreement(id)
    project.members.includes(:service_agreement).find(id)
  end

  def lookup_by_user(user)
    project.members.find_by(user: user)
  end

  def persist(member)
    member.save!
    member
  end
end
