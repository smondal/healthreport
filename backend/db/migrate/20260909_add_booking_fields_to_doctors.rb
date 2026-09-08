class AddBookingFieldsToDoctors < ActiveRecord::Migration[8.1]
  def change
    add_column :doctors, :whatsapp, :string
    add_column :doctors, :email, :string
    add_column :doctors, :booking_platform_url, :string
    add_column :doctors, :available_from, :time
    add_column :doctors, :available_to, :time
    add_column :doctors, :availability_status, :string, default: 'available'

    add_index :doctors, :email
    add_index :doctors, :whatsapp
  end
end
