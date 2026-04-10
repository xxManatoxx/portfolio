class ServiceAgreementRepository
  attr_reader :project

  def initialize(project:)
    @project = project
  end

  def build(member:, **attributes)
    project.service_agreements.build(member: member, **attributes)
  end

  def find_for_member!(member_id)
    project.service_agreements.find_by!(member_id: member_id)
  end

  def persist(service_agreement)
    service_agreement.save!
    service_agreement
  end
end
