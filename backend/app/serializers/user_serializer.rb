class UserSerializer < ActiveModel::Serializer
  attributes :id, :email, :name, :role, :created_at, :last_sign_in_at
end
