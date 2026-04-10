Rails.application.routes.draw do
  get "/health_check", to: "health_check#index"
  get "up" => "rails/health#show", as: :rails_health_check

  draw :v1
end
