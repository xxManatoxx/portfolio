module V1
  module Members
    class IndexUseCase < PrivateBaseUseCase
      private

      def execute
        authorize Member, :index?

        V1::MemberFinder.new(project: project).call
      end
    end
  end
end
