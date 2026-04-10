module V1
  module ServiceAgreements
    class ShowUseCase < PrivateBaseUseCase
      def initialize(member:, project:, member_id:)
        super(member: member, project: project)
        @member_id = member_id
      end

      private

      def execute
        authorize ServiceAgreement, :show?

        ServiceAgreementRepository.new(project: project).find_for_member!(@member_id)
      end
    end
  end
end
