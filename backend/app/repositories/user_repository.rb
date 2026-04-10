class UserRepository
  def build(firebase_uid:, email:)
    User.new(firebase_uid: firebase_uid, email: email)
  end

  def lookup(firebase_uid)
    User.find_by(firebase_uid: firebase_uid)
  end

  def persist(user)
    user.save!
    user
  end
end
