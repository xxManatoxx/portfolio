module V1
  module ServiceAgreements
    class CreateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:, member_id:)
        super(member: member, project: project)
        @form = form
        @member_id = member_id
      end

      private

      def execute
        authorize ServiceAgreement, :create?

        target_member = MemberRepository.new(project: project).find(@member_id)
        repo = ServiceAgreementRepository.new(project: project)

        ApplicationRecord.transaction do
          service_agreement = repo.build(member: target_member, **@form.to_attributes)
          repo.persist(service_agreement)
          record_activity_log(
            action: "create", target_type: "ServiceAgreement",
            target_id: service_agreement.id, summary: "#{target_member.name}のRegistered operational constraints"
          )
          service_agreement
        end
      end
    end
  end
end
