module V1
  module Members
    class UpdateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:, member_id:)
        super(member: member, project: project)
        @form = form
        @member_id = member_id
      end

      private

      def execute
        authorize Member, :update?

        repo = MemberRepository.new(project: project)

        ApplicationRecord.transaction do
          target_member = repo.find(@member_id)
          target_member.assign_attributes(@form.attributes_to_update)
          repo.persist(target_member)
          record_activity_log(
            action: "update", target_type: "Member",
            target_id: target_member.id, summary: "Updated member information for #{target_member.name}"
          )
          repo.find_with_service_agreement(target_member.id)
        end
      end
    end
  end
end
