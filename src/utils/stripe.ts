// Stripe utility functions for Faith Watch donations
// Handles payment processing and donation management

import { loadStripe, Stripe } from '@stripe/stripe-js';

// Initialize Stripe
let stripePromise: Promise<Stripe | null>;

export const getStripe = () => {
  if (!stripePromise) {
    const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
    
    if (!publishableKey) {
      console.warn('Stripe publishable key not found. Please set VITE_STRIPE_PUBLISHABLE_KEY in your .env file');
      return Promise.resolve(null);
    }
    
    stripePromise = loadStripe(publishableKey);
  }
  
  return stripePromise;
};

// Create payment intent (this would typically call your backend)
export const createPaymentIntent = async (amount: number, currency: string = 'usd', metadata?: Record<string, string>) => {
  try {
    const response = await fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata: {
          source: 'faith-watch-donation',
          ...metadata
        }
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating payment intent:', error);
    throw error;
  }
};

// Process donation with Stripe Checkout
export const processDonation = async (
  amount: number,
  donorName?: string,
  donorEmail?: string,
  metadata?: Record<string, string>
) => {
  try {
    const stripe = await getStripe();
    
    if (!stripe) {
      throw new Error('Stripe failed to load. Please check your configuration.');
    }

    // Create payment intent
    const { clientSecret } = await createPaymentIntent(amount, 'usd', {
      donorName: donorName || 'Anonymous',
      donorEmail: donorEmail || '',
      ...metadata
    });

    // Redirect to Stripe Checkout
    const { error } = await stripe.redirectToCheckout({
      clientSecret,
    });

    if (error) {
      throw new Error(error.message || 'Payment failed');
    }
  } catch (error) {
    console.error('Donation processing error:', error);
    throw error;
  }
};

// Validate donation amount
export const validateDonationAmount = (amount: number): { valid: boolean; message?: string } => {
  if (amount < 1) {
    return { valid: false, message: 'Minimum donation amount is $1' };
  }
  
  if (amount > 10000) {
    return { valid: false, message: 'Maximum donation amount is $10,000' };
  }
  
  if (!Number.isFinite(amount)) {
    return { valid: false, message: 'Please enter a valid amount' };
  }
  
  return { valid: true };
};

// Format currency
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

// Get donation impact message based on amount
export const getDonationImpact = (amount: number): string => {
  if (amount >= 100) {
    return 'Your generous donation will help us scale our operations globally!';
  } else if (amount >= 50) {
    return 'Thank you! This helps us maintain our monitoring systems.';
  } else if (amount >= 25) {
    return 'Great! This supports our community initiatives.';
  } else if (amount >= 10) {
    return 'Every contribution counts! Thank you for your support.';
  } else {
    return 'Thank you for supporting our mission!';
  }
};
