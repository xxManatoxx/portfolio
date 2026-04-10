class PublicBaseUseCase
  def call(...)
    execute(...)
  end

  private

  def execute(*)
    raise NotImplementedError, "#{self.class}#execute must be implemented"
  end
end
