module V1
  module ResourceGroups
    class DestroyUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, group_id:)
        super(member: member, project: project)
        @group_id = group_id
      end

      private

      def execute
        repo = ResourceGroupRepository.new(project: project)
        group = repo.find(@group_id)

        authorize group, :destroy?

        ApplicationRecord.transaction do
          group = repo.find_for_update(@group_id)
          record_activity_log(
            action: "delete", target_type: "ResourceGroup",
            target_id: group.id, summary: group.name.to_s
          )
          repo.destroy(group)
        end
      end
    end
  end
end
