class CreateDoctorReviews < ActiveRecord::Migration[8.1]
  def change
    create_table :doctor_reviews do |t|
      t.bigint :doctor_id, null: false
      t.uuid :user_id, null: false
      t.integer :rating, null: false  # 1-5 stars
      t.string :review_title, null: true
      t.text :review_text, null: true
      t.string :visit_type, null: true  # 'consultation', 'follow-up', 'check-up'
      t.datetime :visit_date, null: true
      t.integer :would_recommend, null: true  # 1 (yes) / 0 (no)
      t.jsonb :aspects, default: {}  # {cleanliness: 5, staff: 4, wait_time: 3}
      t.integer :helpful_count, default: 0
      t.boolean :verified_visit, default: false
      t.datetime :approved_at, null: true
      t.datetime :deleted_at, null: true

      t.timestamps
    end

    add_index :doctor_reviews, :doctor_id
    add_index :doctor_reviews, :user_id
    add_index :doctor_reviews, [:doctor_id, :user_id], unique: true  # One review per user per doctor
    add_index :doctor_reviews, :approved_at
    add_index :doctor_reviews, :deleted_at
    add_foreign_key :doctor_reviews, :doctors
    add_foreign_key :doctor_reviews, :users
  end
end
