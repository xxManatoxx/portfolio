namespace :api do
  namespace :v1 do
    namespace :auth do
      get :me, to: "registrations#me"
      resources :registrations, only: [:create]
    end

    resources :resource_entries, only: [:index], path: "resource-entries"

    resources :resource_groups, only: [:index, :show, :create, :update, :destroy], path: "resource-groups" do
      collection do
        post :bulk
      end
    end

    resource :dashboard, only: [] do
      get :summary
    end

    # 設定画面
    resource :projects, only: [] do
      patch :current, on: :collection
    end

    resources :members, only: [:index, :create, :update] do
      resource :service_agreement, only: [:show, :create, :update]
    end

    resource :user_settings, only: [:show, :update]
  end
end
