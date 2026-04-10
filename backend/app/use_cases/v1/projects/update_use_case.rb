module V1
  module Projects
    class UpdateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:)
        super(member: member, project: project)
        @form = form
      end

      private

      def execute
        authorize Project, :update?

        repo = ProjectRepository.new(project: project)

        ApplicationRecord.transaction do
          project.name = @form.name
          repo.persist
          record_activity_log(
            action: "update", target_type: "Project",
            target_id: project.id, summary: "Project System Nameを'#{@form.name}'に更新しました"
          )
        end

        project
      end
    end
  end
end
