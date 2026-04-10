module TenantOptional
  extend ActiveSupport::Concern

  included do
    around_action :skip_tenant_requirement
  end

  private

  def skip_tenant_requirement(&)
    ActsAsTenant.without_tenant(&)
  end
end
