module V1
  module ResourceGroups
    class ShowUseCase < PrivateBaseUseCase
      def initialize(member:, project:, group_id:)
        super(member: member, project: project)
        @group_id = group_id
      end

      private

      def execute
        authorize ResourceGroup, :show?

        repo = ResourceGroupRepository.new(project: project)
        repo.find_with_resource_entries(@group_id)
      end
    end
  end
end
