module FormValidatable
  def validate_form!(form)
    return true if form.valid?

    field_errors = form.errors.map { |e| { field: e.attribute.to_s, message: e.message } }
    render_error(status: :unprocessable_content, type_key: "unprocessable_entity", field_errors:)
    false
  end
end
