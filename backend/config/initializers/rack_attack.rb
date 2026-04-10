Rack::Attack.enabled = !Rails.env.test?

Rack::Attack.safelist("allow_health_check") do |request|
  request.path == "/health_check"
end

Rack::Attack.throttle(
  "auth_throttle",
  limit: ENV.fetch("RACK_ATTACK_AUTH_LIMIT", 20).to_i,
  period: 1.minute
) do |request|
  request.ip if request.path.start_with?("/api/v1/auth")
end

Rack::Attack.throttle(
  "api_throttle",
  limit: ENV.fetch("RACK_ATTACK_API_LIMIT", 300).to_i,
  period: 1.minute
) do |request|
  request.ip if request.path.start_with?("/api/")
end

Rack::Attack.throttled_responder = lambda do |_request|
  body = {
    type: "https://example.com/errors/too_many_requests",
    title: I18n.t("errors.too_many_requests.title"),
    status: 429,
    detail: I18n.t("errors.too_many_requests.detail")
  }.to_json

  [429, { "Content-Type" => "application/json" }, [body]]
end
