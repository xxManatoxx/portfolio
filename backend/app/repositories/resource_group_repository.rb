class ResourceGroupRepository
  PRELOAD_ASSOCIATIONS = { resource_entries: [:category, :payment_method, :allocation_tag, :member] }.freeze

  attr_reader :project

  def initialize(project:)
    @project = project
  end

  def build(name:)
    project.resource_groups.build(name: name)
  end

  def build_item(group:, attributes:)
    group.resource_entries.build(project: project, **attributes)
  end

  def find(id)
    project.resource_groups.find(id)
  end

  def find_for_update(id)
    project.resource_groups.lock("FOR UPDATE").find(id)
  end

  def find_with_resource_entries(id)
    project.resource_groups.includes(PRELOAD_ASSOCIATIONS).find(id)
  end

  def persist(group)
    group.save!
    group
  end

  def add_items(items)
    items.each(&:save!)
  end

  def clear_items(group)
    group.resource_entries.destroy_all
  end

  def destroy(group)
    group.destroy!
  end
end
