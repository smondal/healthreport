'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import Header from '@/app/components/Header';
import { Check, ArrowRight, Zap, Star, Crown, CheckCircle } from 'lucide-react';

interface Plan {
  id: string;
  name: string;
  tier: string;
  price: number;
  monthly_analyses: number;
  description: string;
  cost_per_analysis: number;
}

interface PaymentModalState {
  isOpen: boolean;
  planId: string | null;
  cardNumber: string;
  expiry: string;
  cvc: string;
  name: string;
}

export default function PricingPage() {
  const router = useRouter();
  const { isAuthenticated, token, user, isInitialized } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);
  const [paymentModal, setPaymentModal] = useState<PaymentModalState>({
    isOpen: false,
    planId: null,
    cardNumber: '',
    expiry: '',
    cvc: '',
    name: '',
  });

  useEffect(() => {
    if (isInitialized) {
      fetchPlans();
      if (isAuthenticated && token) {
        fetchCurrentSubscription();
      }
    }
  }, [isInitialized, isAuthenticated, token]);

  const fetchPlans = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/plans`,
        { headers }
      );

      if (response.ok) {
        const data = await response.json();
        setPlans(data);
      }
    } catch (err) {
      console.error('Failed to fetch plans:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentSubscription = async () => {
    if (!token) {
      // User not authenticated, skip subscription fetching
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/subscriptions/current`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setCurrentSubscription(data);
      }
    } catch (err) {
      console.error('Failed to fetch subscription:', err);
    }
  };

  const handleSubscribe = (planId: string) => {
    if (!isAuthenticated || !token) {
      router.push('/login');
      return;
    }
    setPaymentModal({ ...paymentModal, isOpen: true, planId });
  };

  const handlePaymentSubmit = async () => {
    if (!paymentModal.planId || !token) {
      console.error('Missing planId or token:', { planId: paymentModal.planId, hasToken: !!token });
      alert('Missing plan or authentication. Please log in again.');
      return;
    }

    setProcessingPlanId(paymentModal.planId);
    console.log('Submitting payment with token:', token.substring(0, 20) + '...');

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/subscriptions`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ plan_id: paymentModal.planId }),
        }
      );

      const data = await response.json();
      console.log('Subscription response:', { status: response.status, data });

      if (response.ok) {
        await fetchCurrentSubscription();
        setPaymentModal({
          isOpen: false,
          planId: null,
          cardNumber: '',
          expiry: '',
          cvc: '',
          name: '',
        });
        alert('✅ Subscription activated!');
      } else {
        alert(`Failed to subscribe: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Subscription error:', err);
      alert('An error occurred while processing your subscription');
    } finally {
      setProcessingPlanId(null);
    }
  };

  const handleClosePaymentModal = () => {
    setPaymentModal({
      isOpen: false,
      planId: null,
      cardNumber: '',
      expiry: '',
      cvc: '',
      name: '',
    });
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : value;
  };

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  const getPlanIcon = (tier: string) => {
    switch (tier) {
      case 'free':
        return <Zap className="h-6 w-6" />;
      case 'starter':
        return <Star className="h-6 w-6" />;
      case 'pro':
        return <Crown className="h-6 w-6" />;
      default:
        return null;
    }
  };

  const getPlanColor = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'from-slate-400 to-slate-600';
      case 'starter':
        return 'from-blue-400 to-blue-600';
      case 'pro':
        return 'from-purple-400 to-purple-600';
      default:
        return 'from-indigo-400 to-indigo-600';
    }
  };

  const isCurrentPlan = (planId: string) => {
    // If user has a subscription, check if it matches
    if (currentSubscription?.plan?.id) {
      return currentSubscription.plan.id === planId;
    }
    // If no subscription, treat Free plan as default
    const plan = plans.find(p => p.id === planId);
    return plan?.tier === 'free';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <Header
        title="Pricing Plans"
        description="Choose the perfect plan for your health report analysis"
      />

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Pricing Cards */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 mx-auto"></div>
            <p className="text-slate-600 dark:text-slate-400 mt-4">Loading plans...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col relative rounded-2xl shadow-lg transition-all duration-300 border ${
                  isCurrentPlan(plan.id)
                    ? 'border-green-500 dark:border-green-400 ring-2 ring-green-500 ring-opacity-50 shadow-xl'
                    : 'border-slate-200 dark:border-slate-700'
                } ${
                  plan.tier === 'pro' && !isCurrentPlan(plan.id)
                    ? 'md:shadow-2xl md:ring-2 md:ring-purple-500 hover:shadow-2xl'
                    : !isCurrentPlan(plan.id) ? 'hover:shadow-2xl' : ''
                } bg-white dark:bg-slate-800 h-full`}
              >
                {plan.tier === 'pro' && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                      Most Popular
                    </span>
                  </div>
                )}

                {isCurrentPlan(plan.id) && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg">
                      <CheckCircle className="h-4 w-4" />
                      Your Current Plan
                    </span>
                  </div>
                )}

                {/* Plan Header */}
                <div className={`bg-gradient-to-r ${getPlanColor(plan.tier)} p-6 rounded-t-2xl text-white`}>
                  <div className="flex items-center gap-3 mb-3">
                    {getPlanIcon(plan.tier)}
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                  </div>
                  <p className="text-sm opacity-90">{plan.description}</p>
                </div>

                {/* Plan Content */}
                <div className="p-6 space-y-6 flex flex-col flex-1">
                  {/* Price */}
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-slate-900 dark:text-white">
                        ${plan.price.toFixed(2)}
                      </span>
                      {plan.price > 0 && (
                        <span className="text-slate-600 dark:text-slate-400">/month</span>
                      )}
                    </div>
                    {plan.monthly_analyses < 999 && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                        ${Number(plan.cost_per_analysis).toFixed(2)} per analysis
                      </p>
                    )}
                  </div>

                  {/* Analyses Limit */}
                  <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                    <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                      {plan.monthly_analyses === 999 ? '∞' : plan.monthly_analyses}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      analyses per month
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        {plan.monthly_analyses === 999
                          ? 'Unlimited Lab & Imaging analysis'
                          : `Up to ${plan.monthly_analyses} Lab & Imaging analyses`}
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        Unlimited Prescription storage
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        Family member management
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">
                        Health trends & analytics
                      </span>
                    </div>
                    {plan.tier === 'pro' && (
                      <>
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-slate-700 dark:text-slate-300">
                            Priority support
                          </span>
                        </div>
                        <div className="flex items-start gap-3">
                          <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-slate-700 dark:text-slate-300">
                            Doctor recommendations
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Spacer */}
                  <div className="flex-1"></div>

                  {/* CTA Button */}
                  <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700">
                    {isCurrentPlan(plan.id) ? (
                      <button
                        disabled
                        className="w-full py-3 bg-slate-300 dark:bg-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-lg cursor-not-allowed"
                      >
                        Current Plan
                      </button>
                    ) : (
                      <button
                        onClick={() => handleSubscribe(plan.id)}
                        disabled={processingPlanId !== null}
                        className="w-full py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-indigo-400 disabled:to-blue-400 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                      {processingPlanId === plan.id ? (
                        <>
                          <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          Choose Plan
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                      </button>
                    )}
                  </div>

                  {plan.tier === 'free' && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center mt-3">
                      No credit card required
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Payment Modal */}
        {paymentModal.isOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                Complete Payment
              </h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={paymentModal.name}
                    onChange={(e) =>
                      setPaymentModal({ ...paymentModal, name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    placeholder="4242 4242 4242 4242"
                    maxLength={19}
                    value={paymentModal.cardNumber}
                    onChange={(e) =>
                      setPaymentModal({
                        ...paymentModal,
                        cardNumber: formatCardNumber(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Demo: 4242 4242 4242 4242
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      placeholder="12/25"
                      maxLength={5}
                      value={paymentModal.expiry}
                      onChange={(e) =>
                        setPaymentModal({
                          ...paymentModal,
                          expiry: formatExpiry(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      CVC
                    </label>
                    <input
                      type="text"
                      placeholder="123"
                      maxLength={4}
                      value={paymentModal.cvc}
                      onChange={(e) =>
                        setPaymentModal({
                          ...paymentModal,
                          cvc: e.target.value.replace(/\D/g, ''),
                        })
                      }
                      className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                  <p className="text-xs text-blue-700 dark:text-blue-300">
                    <strong>Demo Mode:</strong> Use card 4242 4242 4242 4242, any future date, and any 3-digit CVC
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleClosePaymentModal}
                  className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePaymentSubmit}
                  disabled={
                    processingPlanId !== null ||
                    !paymentModal.name ||
                    !paymentModal.cardNumber ||
                    !paymentModal.expiry ||
                    !paymentModal.cvc
                  }
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:from-indigo-400 disabled:to-blue-400 text-white font-semibold rounded-lg transition flex items-center justify-center gap-2"
                >
                  {processingPlanId ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Processing...
                    </>
                  ) : (
                    'Pay Now'
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FAQ Section */}
        <div className="mt-16 bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">
            Frequently Asked Questions
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Can I change my plan anytime?
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                What happens to my data if I cancel?
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Your data remains safely stored. You can still view all your reports and download them. You just won't be able to analyze new reports.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Is there a free trial?
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Yes! Start with our Free plan and get 5 analyses per month. No credit card required.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                What does "analysis" mean?
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                An analysis is the AI processing of a Lab or Imaging report. Prescription documents don't count toward your quota - they're stored for free.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Do you offer team/enterprise plans?
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                Contact us at support@rxanalyze.com for custom enterprise plans with advanced features.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
