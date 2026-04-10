class HealthCheckController < ApplicationController
  include TenantOptional

  skip_before_action :authenticate_user!
  skip_before_action :set_project!

  def index
    render json: { status: "ok", version: "1.0.0" }
  end
end
