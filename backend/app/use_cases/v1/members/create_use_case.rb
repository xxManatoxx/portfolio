module V1
  module Members
    class CreateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:)
        super(member: member, project: project)
        @form = form
      end

      private

      def execute
        authorize Member, :create?

        repo = MemberRepository.new(project: project)

        ApplicationRecord.transaction do
          new_member = repo.build(name: @form.name, role: @form.role)
          repo.persist(new_member)
          record_activity_log(
            action: "create", target_type: "Member",
            target_id: new_member.id, summary: "Added member #{new_member.name} to the project"
          )
          new_member
        end
      end
    end
  end
end
