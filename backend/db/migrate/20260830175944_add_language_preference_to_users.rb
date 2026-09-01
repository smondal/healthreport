class AddLanguagePreferenceToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :language_preference, :string, default: 'english'
  end
end
