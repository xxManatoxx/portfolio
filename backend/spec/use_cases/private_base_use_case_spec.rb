require "rails_helper"

RSpec.describe PrivateBaseUseCase do
  include_context "project_setup"

  describe "#initialize" do
    it "member と project がセットされること" do
      use_case = described_class.new(member: membership, project: project)

      expect(use_case.member).to eq membership
      expect(use_case.project).to eq project
    end
  end

  describe "#pundit_user" do
    it "member を返すこと" do
      use_case = described_class.new(member: membership, project: project)

      expect(use_case.send(:pundit_user)).to eq membership
    end
  end

  describe "#call" do
    context "execute 内で authorize を呼ばない場合" do
      let(:use_case_class) do
        Class.new(described_class) do
          private

          def execute
            :result_without_authorize
          end
        end
      end

      it "Pundit::AuthorizationNotPerformedError が発生すること" do
        use_case = use_case_class.new(member: membership, project: project)

        expect { use_case.call }.to raise_error(Pundit::AuthorizationNotPerformedError)
      end
    end

    context "execute 内で authorize を呼ぶ場合" do
      let(:use_case_class) do
        Class.new(described_class) do
          private

          def execute
            authorize ResourceGroup, :show?
            :result_with_authorize
          end
        end
      end

      it "正常に結果を返すこと" do
        use_case = use_case_class.new(member: membership, project: project)

        expect(use_case.call).to eq :result_with_authorize
      end
    end
  end
end
