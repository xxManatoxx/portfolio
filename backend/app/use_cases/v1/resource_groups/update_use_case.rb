module V1
  module ResourceGroups
    class UpdateUseCase < PrivateBaseUseCase
      include ActivityLoggable

      def initialize(member:, project:, form:, group_id:)
        super(member: member, project: project)
        @form = form
        @group_id = group_id
      end

      private

      def execute
        repo = ResourceGroupRepository.new(project: project)
        authorize repo.find(@group_id), :update?

        ApplicationRecord.transaction do
          group = repo.find_for_update(@group_id)
          update_group(repo, group)
          repo.find_with_resource_entries(group.id)
        end
      end

      def update_group(repo, group)
        group.name = @form.name
        repo.clear_items(group)
        repo.persist(group)
        repo.add_items(build_resource_entries(repo, group))
        record_activity_log(
          action: "update", target_type: "ResourceGroup",
          target_id: group.id, summary: @form.name.to_s
        )
      end

      def build_resource_entries(repo, group)
        @form.items.map { |resource_entry_form| build_resource_entry(repo, group, resource_entry_form) }
      end

      def build_resource_entry(repo, group, resource_entry_form)
        repo.build_item(
          group: group,
          attributes: {
            item_type: resource_entry_form.item_type, name: @form.name, value: resource_entry_form.value,
            category_id: resource_entry_form.category_id, entry_date: resource_entry_form.entry_date,
            payment_method_id: resource_entry_form.payment_method_id, status: resource_entry_form.status,
            allocation_tag_id: resource_entry_form.allocation_tag_id, member_id: resource_entry_form.member_id,
            memo: resource_entry_form.memo
          }
        ).set_effective_date!
      end
    end
  end
end
