require "rails_helper"

RSpec.describe UserSettingPolicy do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }

  describe "#show?" do
    context "自分の UserSetting の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { create(:user_setting, user: user) }

      it { is_expected.to be_show }
    end

    context "新規レコード（未保存）の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { user.build_user_setting(settings: {}) }

      it { is_expected.to be_show }
    end

    context "他人の UserSetting の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { create(:user_setting, user: other_user) }

      it { is_expected.not_to be_show }
    end
  end

  describe "#update?" do
    context "自分の UserSetting の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { create(:user_setting, user: user) }

      it { is_expected.to be_update }
    end

    context "新規レコード（未保存）の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { user.build_user_setting(settings: {}) }

      it { is_expected.to be_update }
    end

    context "他人の UserSetting の場合" do
      subject { described_class.new(user, user_setting) }

      let(:user_setting) { create(:user_setting, user: other_user) }

      it { is_expected.not_to be_update }
    end
  end
end
