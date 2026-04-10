require "skooma"

path_to_openapi = Rails.root.join("../packages/api-contract/openapi.json")

RSpec.configure do |config|
  config.include Skooma::RSpec[path_to_openapi], type: :request
end
