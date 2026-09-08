require 'ostruct'

class StripeService
  def self.create_customer(user)
    raise "User cannot be nil" if user.blank?

    # If no API key configured, mock the response for development
    if ENV['STRIPE_API_KEY'].blank?
      Rails.logger.warn("⚠️  Stripe API key not configured. Using mock customer.")
      mock_customer = OpenStruct.new(id: "cus_dev_#{user.id[0..8]}")
      user.update(stripe_customer_id: mock_customer.id)
      return mock_customer
    end

    stripe_customer = Stripe::Customer.create(
      email: user.email,
      name: user.name,
      metadata: {
        user_id: user.id
      }
    )

    user.update(stripe_customer_id: stripe_customer.id)
    stripe_customer
  end

  def self.get_or_create_customer(user)
    # If no API key configured, return mock customer
    if ENV['STRIPE_API_KEY'].blank?
      if user.stripe_customer_id.present?
        return OpenStruct.new(id: user.stripe_customer_id)
      else
        return create_customer(user)
      end
    end

    if user.stripe_customer_id.present?
      Stripe::Customer.retrieve(user.stripe_customer_id)
    else
      create_customer(user)
    end
  end

  def self.create_subscription(user, plan)
    customer = get_or_create_customer(user)

    # If no API key configured, mock the response
    if ENV['STRIPE_API_KEY'].blank?
      Rails.logger.warn("⚠️  Stripe API key not configured. Using mock subscription.")
      # Generate unique mock ID including plan to avoid uniqueness constraint violations
      mock_sub_id = "sub_dev_#{user.id[0..6]}_#{plan.id[0..6]}_#{SecureRandom.hex(4)}"
      mock_sub = OpenStruct.new(
        id: mock_sub_id,
        status: 'active',
        current_period_start: Time.current.to_i,
        current_period_end: (Time.current + 1.month).to_i
      )

      Subscription.create!(
        user_id: user.id,
        plan_id: plan.id,
        stripe_subscription_id: mock_sub.id,
        status: 'active',
        current_period_start: Time.current,
        current_period_end: Time.current + 1.month
      )

      return mock_sub
    end

    stripe_subscription = Stripe::Subscription.create(
      customer: customer.id,
      items: [
        {
          price: plan.stripe_price_id
        }
      ],
      metadata: {
        plan_id: plan.id,
        user_id: user.id
      }
    )

    # Create subscription record in database
    Subscription.create!(
      user_id: user.id,
      plan_id: plan.id,
      stripe_subscription_id: stripe_subscription.id,
      status: stripe_subscription.status,
      current_period_start: Time.at(stripe_subscription.current_period_start),
      current_period_end: Time.at(stripe_subscription.current_period_end)
    )

    stripe_subscription
  end

  def self.cancel_subscription(subscription)
    # If no API key configured, mock the response
    if ENV['STRIPE_API_KEY'].blank?
      Rails.logger.warn("⚠️  Stripe API key not configured. Using mock cancel subscription.")
      subscription.update(
        status: 'canceled',
        canceled_at: Time.current,
        cancel_at: Time.current
      )
      return OpenStruct.new(id: subscription.stripe_subscription_id, status: 'canceled')
    end

    stripe_subscription = Stripe::Subscription.delete(subscription.stripe_subscription_id)

    subscription.update(
      status: stripe_subscription.status,
      canceled_at: Time.current,
      cancel_at: stripe_subscription.canceled_at ? Time.at(stripe_subscription.canceled_at) : Time.current
    )

    stripe_subscription
  end

  def self.update_subscription(subscription, plan)
    # If no API key configured, mock the response
    if ENV['STRIPE_API_KEY'].blank?
      Rails.logger.warn("⚠️  Stripe API key not configured. Using mock update subscription.")
      subscription.update(
        plan_id: plan.id,
        status: 'active'
      )
      return OpenStruct.new(id: subscription.stripe_subscription_id, status: 'active')
    end

    stripe_subscription = Stripe::Subscription.retrieve(subscription.stripe_subscription_id)

    # Get the first item (price) and update it
    item_id = stripe_subscription.items.data.first.id

    updated_subscription = Stripe::Subscription.update(
      stripe_subscription.id,
      items: [
        {
          id: item_id,
          price: plan.stripe_price_id
        }
      ]
    )

    subscription.update(
      plan_id: plan.id,
      status: updated_subscription.status
    )

    updated_subscription
  end

  def self.handle_webhook(event)
    case event.type
    when 'customer.subscription.updated'
      handle_subscription_updated(event.data.object)
    when 'customer.subscription.deleted'
      handle_subscription_deleted(event.data.object)
    when 'invoice.payment_succeeded'
      handle_invoice_paid(event.data.object)
    when 'invoice.payment_failed'
      handle_invoice_failed(event.data.object)
    end
  end

  private

  def self.handle_subscription_updated(stripe_subscription)
    subscription = Subscription.find_by(stripe_subscription_id: stripe_subscription.id)
    return unless subscription

    subscription.update(
      status: stripe_subscription.status,
      current_period_start: Time.at(stripe_subscription.current_period_start),
      current_period_end: Time.at(stripe_subscription.current_period_end),
      cancel_at: stripe_subscription.cancel_at ? Time.at(stripe_subscription.cancel_at) : nil
    )

    Rails.logger.info("Updated subscription #{subscription.id}: #{stripe_subscription.status}")
  end

  def self.handle_subscription_deleted(stripe_subscription)
    subscription = Subscription.find_by(stripe_subscription_id: stripe_subscription.id)
    return unless subscription

    subscription.update(
      status: 'canceled',
      canceled_at: Time.current
    )

    Rails.logger.info("Canceled subscription #{subscription.id}")
  end

  def self.handle_invoice_paid(invoice)
    subscription = Subscription.find_by(stripe_subscription_id: invoice.subscription)
    return unless subscription

    Rails.logger.info("Invoice #{invoice.id} paid for subscription #{subscription.id}")
  end

  def self.handle_invoice_failed(invoice)
    subscription = Subscription.find_by(stripe_subscription_id: invoice.subscription)
    return unless subscription

    subscription.update(status: 'past_due')
    Rails.logger.warn("Invoice #{invoice.id} failed for subscription #{subscription.id}")
  end
end
