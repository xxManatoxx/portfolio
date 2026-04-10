module V1
  module ServiceAgreements
    class UpdateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:, member_id:)
        super(member: member, project: project)
        @form = form
        @member_id = member_id
      end

      private

      def execute
        authorize ServiceAgreement, :update?

        repo = ServiceAgreementRepository.new(project: project)

        ApplicationRecord.transaction do
          service_agreement = repo.find_for_member!(@member_id)
          service_agreement.assign_attributes(@form.to_attributes)
          repo.persist(service_agreement)
          record_activity_log(
            action: "update", target_type: "ServiceAgreement",
            target_id: service_agreement.id,
            summary: "#{service_agreement.member.name}のUpdated operational constraints"
          )
          service_agreement
        end
      end
    end
  end
end
