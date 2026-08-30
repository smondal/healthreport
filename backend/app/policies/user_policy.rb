class UserPolicy < ApplicationPolicy
  def show?
    user.id == record.id || user.admin?
  end

  def update?
    user.id == record.id || user.admin?
  end

  def destroy?
    user.id == record.id || user.admin?
  end

  def data_export?
    user.id == record.id
  end

  def revoke_consent?
    user.id == record.id
  end
end
