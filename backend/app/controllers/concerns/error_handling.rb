module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from ActiveRecord::RecordNotFound, with: :handle_not_found
    rescue_from ActiveRecord::RecordInvalid, with: :handle_record_invalid
    rescue_from ActiveRecord::RecordNotUnique, with: :handle_conflict
    rescue_from Pundit::NotAuthorizedError, with: :handle_forbidden
  end

  private

  def handle_not_found(_exception)
    render_error(status: :not_found, type_key: "not_found")
  end

  def handle_record_invalid(exception)
    field_errors = exception.record.errors.map { |e| { field: e.attribute.to_s, message: e.message } }
    render_error(status: :unprocessable_content, type_key: "unprocessable_entity", field_errors:)
  end

  def handle_conflict(_exception)
    render_error(status: :conflict, type_key: "conflict")
  end

  def handle_forbidden(_exception)
    render_error(status: :forbidden, type_key: "forbidden")
  end

  def render_error(status:, type_key:, field_errors: nil)
    body = {
      type: "https://example.com/errors/#{type_key}",
      title: I18n.t("errors.#{type_key}.title"),
      status: Rack::Utils.status_code(status),
      detail: I18n.t("errors.#{type_key}.detail")
    }
    body[:errors] = field_errors if field_errors
    render json: body, status: status
  end
end
