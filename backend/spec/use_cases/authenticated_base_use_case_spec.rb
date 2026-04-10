require "rails_helper"

RSpec.describe AuthenticatedBaseUseCase do
  let(:user) { create(:user) }

  describe "#initialize" do
    it "user がセットされること" do
      use_case = described_class.new(user: user)

      expect(use_case.user).to eq user
    end
  end

  describe "#pundit_user" do
    it "user を返すこと" do
      use_case = described_class.new(user: user)

      expect(use_case.send(:pundit_user)).to eq user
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
        use_case = use_case_class.new(user: user)

        expect { use_case.call }.to raise_error(Pundit::AuthorizationNotPerformedError)
      end
    end

    context "execute 内で authorize を呼ぶ場合" do
      let(:use_case_class) do
        Class.new(described_class) do
          private

          def execute
            setting = user.user_setting || user.build_user_setting(settings: {})
            authorize setting, :show?
            :result_with_authorize
          end
        end
      end

      it "正常に結果を返すこと" do
        use_case = use_case_class.new(user: user)

        expect(use_case.call).to eq :result_with_authorize
      end
    end
  end
end
