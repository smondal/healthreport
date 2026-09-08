module Api
  module V1
    class SubscriptionsController < ApplicationController
      before_action :authenticate_request!, except: [:plans]
      before_action :set_subscription, only: [:cancel, :update_plan]

      # GET /api/v1/plans
      # Get all available pricing plans (public, no auth required)
      def plans
        @plans = Plan.active.order(tier: :asc)
        render json: @plans.map { |p| plan_json(p) }
      end

      # GET /api/v1/subscriptions/current
      # Get current user's subscription
      def current
        subscription = current_user.active_subscription
        if subscription
          render json: subscription_json(subscription)
        else
          render json: {
            id: nil,
            status: 'free',
            plan: nil,
            message: 'No active subscription'
          }
        end
      end

      # POST /api/v1/subscriptions
      # Create a new subscription for user
      def create
        return render json: { error: 'Not authenticated' }, status: 401 unless current_user

        plan = Plan.find(params[:plan_id])
        return render json: { error: 'Plan not found' }, status: 404 unless plan

        # Cancel existing active subscription if any
        if current_user.active_subscription
          StripeService.cancel_subscription(current_user.active_subscription)
        end

        begin
          stripe_subscription = StripeService.create_subscription(current_user, plan)

          render json: subscription_json(current_user.active_subscription), status: 201
        rescue Stripe::CardError => e
          render json: { error: 'Payment failed', message: e.message }, status: 422
        rescue StandardError => e
          Rails.logger.error("Subscription creation error: #{e.message}")
          render json: { error: e.message }, status: 422
        end
      end

      # PATCH /api/v1/subscriptions/:id/update-plan
      # Upgrade or downgrade subscription plan
      def update_plan
        plan = Plan.find(params[:plan_id])
        return render json: { error: 'Plan not found' }, status: 404 unless plan

        begin
          StripeService.update_subscription(@subscription, plan)
          render json: subscription_json(@subscription.reload)
        rescue StandardError => e
          Rails.logger.error("Plan update error: #{e.message}")
          render json: { error: e.message }, status: 422
        end
      end

      # DELETE /api/v1/subscriptions/:id/cancel
      # Cancel subscription
      def cancel
        begin
          StripeService.cancel_subscription(@subscription)
          render json: { success: true, message: 'Subscription canceled' }
        rescue StandardError => e
          render json: { error: e.message }, status: 422
        end
      end

      # POST /api/v1/subscriptions/webhook
      # Handle Stripe webhooks
      def webhook
        payload = request.body.read
        sig_header = request.env['HTTP_STRIPE_SIGNATURE']

        begin
          event = Stripe::Webhook.construct_event(
            payload, sig_header, ENV['STRIPE_WEBHOOK_SECRET']
          )
        rescue JSON::JSONError => e
          render json: { error: 'Invalid JSON' }, status: 400
          return
        rescue Stripe::SignatureVerificationError => e
          render json: { error: 'Invalid signature' }, status: 401
          return
        end

        StripeService.handle_webhook(event)
        render json: { success: true }
      end

      private

      def set_subscription
        @subscription = Subscription.find(params[:id])
        return render json: { error: 'Unauthorized' }, status: 403 unless @subscription.user_id == current_user.id
      end

      def plan_json(plan)
        {
          id: plan.id,
          name: plan.name,
          tier: plan.tier,
          price: plan.price.to_f,
          monthly_analyses: plan.monthly_analyses,
          description: plan.description,
          stripe_price_id: plan.stripe_price_id,
          cost_per_analysis: plan.cost_per_analysis
        }
      end

      def subscription_json(subscription)
        {
          id: subscription.id,
          user_id: subscription.user_id,
          plan_id: subscription.plan_id,
          status: subscription.status,
          plan: plan_json(subscription.plan),
          stripe_subscription_id: subscription.stripe_subscription_id,
          current_period_start: subscription.current_period_start,
          current_period_end: subscription.current_period_end,
          cancel_at: subscription.cancel_at,
          days_until_renewal: subscription.days_until_renewal,
          active: subscription.active?
        }
      end
    end
  end
end
