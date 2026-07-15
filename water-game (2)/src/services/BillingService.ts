/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MOCK Google Play Billing Service
 * 
 * This file acts as the billing interface to communicate with a native Android wrapper 
 * (like Capacitor/Cordova or TWA) using the Google Play Billing Library.
 * 
 * Since this runs in a web environment by default, this service implements
 * mock business logic mimicking Google Play Billing flows to test UI and functionality.
 */

export interface Product {
  id: string;
  type: 'inapp' | 'subs';
  title: string;
  description: string;
  price: string;
  priceAmountMicros: number;
  priceCurrencyCode: string;
}

export const PRODUCTS: Record<string, Product> = {
  // Coin Packs
  coins_100: {
    id: 'coins_100',
    type: 'inapp',
    title: 'Starter Pack',
    description: '100 Coins',
    price: '₹49',
    priceAmountMicros: 49000000,
    priceCurrencyCode: 'INR',
  },
  coins_10000: {
    id: 'coins_10000',
    type: 'inapp',
    title: 'Popular Pack',
    description: '10,000 Coins',
    price: '₹199',
    priceAmountMicros: 199000000,
    priceCurrencyCode: 'INR',
  },
  coins_100000: {
    id: 'coins_100000',
    type: 'inapp',
    title: 'Ultimate Pack',
    description: '100,000 Coins',
    price: '₹249',
    priceAmountMicros: 249000000,
    priceCurrencyCode: 'INR',
  },
  coins_1000000: {
    id: 'coins_1000000',
    type: 'inapp',
    title: 'Mega Pack',
    description: '1,000,000 Coins',
    price: '₹499',
    priceAmountMicros: 499000000,
    priceCurrencyCode: 'INR',
  },

  // Remove Ads
  no_ads_2_month: {
    id: 'no_ads_2_month',
    type: 'subs',
    title: '2 Months',
    description: 'Banner + Native',
    price: '₹99',
    priceAmountMicros: 99000000,
    priceCurrencyCode: 'INR',
  },
  no_ads_3_month: {
    id: 'no_ads_3_month',
    type: 'subs',
    title: '3 Months',
    description: 'Banner + Native + Interstitial',
    price: '₹149',
    priceAmountMicros: 149000000,
    priceCurrencyCode: 'INR',
  },
  no_ads_6_month: {
    id: 'no_ads_6_month',
    type: 'subs',
    title: '6 Months',
    description: 'Banner + Native + Interstitial + Rewarded',
    price: '₹249',
    priceAmountMicros: 249000000,
    priceCurrencyCode: 'INR',
  },
  no_ads_lifetime: {
    id: 'no_ads_lifetime',
    type: 'inapp', // One-time purchase
    title: 'All Ads Forever',
    description: 'Permanently remove All Ads.',
    price: '₹2999',
    priceAmountMicros: 2999000000,
    priceCurrencyCode: 'INR',
  }
};

export class BillingService {
  /**
   * Initializes the Google Play Billing client connection.
   */
  static async initialize(): Promise<boolean> {
    // Mock connection delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return true;
  }

  /**
   * Triggers the Google Play purchase flow for the selected product ID.
   */
  static async purchaseProduct(productId: string): Promise<{ success: boolean; error?: string }> {
    // Mock processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate successful purchase
    // In production, this awaits the native bridge for the Play Store overlay
    return { success: true };
  }

  /**
   * Connects to Google Play to restore previous purchases, checking entitlements.
   */
  static async restorePurchases(): Promise<{ success: boolean; restoredAdsPlan?: string; restoredExpiry?: number; message?: string }> {
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Mock checking local storage first since this is a web environment mockup
    const savedPlan = localStorage.getItem('water_sort_ads_plan');
    const savedExpiry = localStorage.getItem('water_sort_ads_plan_expiry');
    
    if (savedPlan) {
       return {
         success: true,
         restoredAdsPlan: savedPlan,
         restoredExpiry: savedExpiry ? parseInt(savedExpiry, 10) : undefined,
         message: "Purchases successfully restored!"
       };
    }
    
    return {
      success: true,
      message: "No active purchases found to restore."
    };
  }

  static getCoinRewardForProductId(productId: string): number {
    switch(productId) {
      case 'coins_100': return 100;
      case 'coins_10000': return 10000;
      case 'coins_100000': return 100000;
      case 'coins_1000000': return 1000000;
      default: return 0;
    }
  }

  static getPlanDurationMs(productId: string): number {
    const ONE_DAY = 24 * 60 * 60 * 1000;
    switch(productId) {
      case 'no_ads_2_month': return 60 * ONE_DAY;
      case 'no_ads_3_month': return 90 * ONE_DAY;
      case 'no_ads_6_month': return 180 * ONE_DAY;
      default: return 0;
    }
  }
}
