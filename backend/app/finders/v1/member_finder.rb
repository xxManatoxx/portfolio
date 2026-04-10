module V1
  class MemberFinder
    INCLUDES = [:service_agreement].freeze

    def initialize(project:)
      @project = project
    end

    def call
      @project.members.includes(INCLUDES).order(:created_at)
    end
  end
end
