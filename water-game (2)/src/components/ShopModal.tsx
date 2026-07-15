/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, RefreshCcw, Loader2, Sparkles, ShieldCheck, Zap, Crown } from 'lucide-react';
import { BillingService, PRODUCTS } from '../services/BillingService';
import { audio } from '../utils/audio';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  coins: number;
  setCoins: (val: number | ((prev: number) => number)) => void;
  activeAdsPlan: string | null;
  setActiveAdsPlan: (plan: string | null) => void;
  adsPlanExpiry: number | null;
  setAdsPlanExpiry: (expiry: number | null) => void;
  setClaimedReward: (msg: string) => void;
  setShowClaimModal: (show: boolean) => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  onClose,
  coins,
  setCoins,
  activeAdsPlan,
  setActiveAdsPlan,
  adsPlanExpiry,
  setAdsPlanExpiry,
  setClaimedReward,
  setShowClaimModal
}) => {
  const [activeTab, setActiveTab] = useState<'coins' | 'ads'>('coins');
  const [isProcessingId, setIsProcessingId] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  // Auto-detect plan expiry when shop opens or mounts
  useEffect(() => {
    if (activeAdsPlan && activeAdsPlan !== 'no_ads_lifetime' && adsPlanExpiry) {
      if (Date.now() > adsPlanExpiry) {
        // Plan expired
        setActiveAdsPlan(null);
        setAdsPlanExpiry(null);
        localStorage.removeItem('water_sort_ads_plan');
        localStorage.removeItem('water_sort_ads_plan_expiry');
      }
    }
  }, [isOpen, activeAdsPlan, adsPlanExpiry, setActiveAdsPlan, setAdsPlanExpiry]);

  if (!isOpen) return null;

  const handlePurchase = async (productId: string) => {
    if (isProcessingId) return;
    
    // Prevent duplicate lifetime purchase
    if (productId === 'no_ads_lifetime' && activeAdsPlan === 'no_ads_lifetime') {
      audio.playInvalid();
      return;
    }

    audio.playClick();
    setIsProcessingId(productId);

    try {
      const res = await BillingService.purchaseProduct(productId);
      if (res.success) {
        audio.playWin();
        const product = PRODUCTS[productId];
        
        if (product.type === 'inapp' && productId.startsWith('coins_')) {
          const addedCoins = BillingService.getCoinRewardForProductId(productId);
          setCoins(prev => {
            const next = prev + addedCoins;
            localStorage.setItem('water_sort_coins', String(next));
            return next;
          });
          setClaimedReward(`🎉 PURCHASE SUCCESSFUL!\n🪙 ${addedCoins.toLocaleString()} Coins have been added to your balance.`);
          setShowClaimModal(true);
        } else if (productId.startsWith('no_ads_')) {
          const durationMs = BillingService.getPlanDurationMs(productId);
          setActiveAdsPlan(productId);
          localStorage.setItem('water_sort_ads_plan', productId);
          
          if (productId === 'no_ads_lifetime') {
            setAdsPlanExpiry(null);
            localStorage.removeItem('water_sort_ads_plan_expiry');
            setClaimedReward(`👑 LIFETIME NO ADS UNLOCKED!\nThank you for your purchase. Banner and Interstitial ads are permanently removed.`);
          } else {
            const expiry = Date.now() + durationMs;
            setAdsPlanExpiry(expiry);
            localStorage.setItem('water_sort_ads_plan_expiry', String(expiry));
            setClaimedReward(`⭐ NO ADS ENABLED!\nAds removed successfully. Valid until ${new Date(expiry).toLocaleDateString()}.`);
          }
          setShowClaimModal(true);
        }
      }
    } catch (err) {
      console.error(err);
      audio.playInvalid();
    } finally {
      setIsProcessingId(null);
    }
  };

  const handleRestore = async () => {
    if (isRestoring || isProcessingId) return;
    audio.playClick();
    setIsRestoring(true);

    try {
      const res = await BillingService.restorePurchases();
      if (res.success && res.restoredAdsPlan) {
        // If it was already active, we don't need to do much, but we update state just in case
        if (res.restoredAdsPlan !== activeAdsPlan) {
          setActiveAdsPlan(res.restoredAdsPlan);
          localStorage.setItem('water_sort_ads_plan', res.restoredAdsPlan);
          if (res.restoredExpiry) {
            setAdsPlanExpiry(res.restoredExpiry);
            localStorage.setItem('water_sort_ads_plan_expiry', String(res.restoredExpiry));
          } else {
            setAdsPlanExpiry(null);
            localStorage.removeItem('water_sort_ads_plan_expiry');
          }
          audio.playWin();
          setClaimedReward(`🔄 RESTORE SUCCESSFUL!\nYour previous purchases have been restored.`);
          setShowClaimModal(true);
        } else {
           setClaimedReward(`✅ ALL UP TO DATE\nYour purchases are already active.`);
           setShowClaimModal(true);
        }
      } else {
        setClaimedReward(`ℹ️ ${res.message || "No purchases found to restore."}`);
        setShowClaimModal(true);
      }
    } catch (err) {
      console.error(err);
      audio.playInvalid();
    } finally {
      setIsRestoring(false);
    }
  };

  const renderCoinPacks = () => {
    const coinProducts = [
      { id: 'coins_100', icon: '🥉', badge: null, bg: 'from-amber-700/40 to-amber-900/40' },
      { id: 'coins_10000', icon: '🥈', badge: null, bg: 'from-slate-600/40 to-slate-800/40' },
      { id: 'coins_100000', icon: '⭐', badge: 'Most Popular', bg: 'from-yellow-500/40 to-amber-600/40', highlight: true },
      { id: 'coins_1000000', icon: '👑', badge: 'Best Value', bg: 'from-fuchsia-600/40 to-purple-800/40', highlight: true }
    ];

    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-4 w-full">
        {coinProducts.map(cp => {
          const prod = PRODUCTS[cp.id];
          const isProcessing = isProcessingId === prod.id;
          return (
            <motion.div 
              key={prod.id}
              whileHover={{ y: -2 }}
              whileTap={{ y: 1 }}
              className={`relative flex flex-col items-center p-4 rounded-3xl border-2 ${cp.highlight ? 'border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.15)]' : 'border-white/10'} bg-gradient-to-br ${cp.bg} backdrop-blur-md overflow-hidden`}
            >
              {cp.badge && (
                <div className="absolute top-0 inset-x-0 mx-auto w-max px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-[9px] font-black uppercase tracking-wider rounded-b-lg shadow-md">
                  {cp.badge}
                </div>
              )}
              <div className="text-4xl sm:text-5xl my-3 drop-shadow-lg filter">
                {cp.icon}
              </div>
              <h3 className="text-white font-extrabold text-lg sm:text-xl tracking-wide">{prod.description}</h3>
              <div className="text-amber-400 text-xs font-bold uppercase tracking-widest mt-1 mb-4 opacity-90">{prod.title}</div>
              <button
                onClick={() => handlePurchase(prod.id)}
                disabled={isProcessing}
                className={`w-full py-2.5 rounded-xl font-black text-sm sm:text-base tracking-wide flex items-center justify-center gap-2 transition ${cp.highlight ? 'bg-amber-400 text-neutral-950 hover:bg-amber-300' : 'bg-white/15 text-white hover:bg-white/25'} active:scale-95`}
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : prod.price}
              </button>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderAdsPlans = () => {
    const plans = [
      { id: 'no_ads_2_month', icon: '📅' },
      { id: 'no_ads_3_month', icon: '📅' },
      { id: 'no_ads_6_month', icon: '📅' },
      { id: 'no_ads_lifetime', icon: '👑', highlight: true }
    ];

    return (
      <div className="flex flex-col gap-3 w-full">
        {plans.map(plan => {
          const prod = PRODUCTS[plan.id];
          const isProcessing = isProcessingId === prod.id;
          const isOwned = activeAdsPlan === prod.id;
          
          let statusText = null;
          if (isOwned) {
            statusText = prod.id === 'no_ads_lifetime' ? 'OWNED' : 'ACTIVE';
          } else if (activeAdsPlan === 'no_ads_lifetime') {
            statusText = 'INCLUDED'; // If they own lifetime, others are moot
          }
          
          const isDisabled = isProcessing || isOwned || activeAdsPlan === 'no_ads_lifetime';

          return (
            <motion.div 
              key={prod.id}
              whileHover={{ scale: isDisabled ? 1 : 1.01 }}
              className={`relative flex items-center justify-between p-4 rounded-2xl border-2 ${plan.highlight ? 'border-indigo-400/50 bg-gradient-to-r from-indigo-900/40 to-purple-900/40 shadow-[0_0_15px_rgba(129,140,248,0.2)]' : 'border-white/10 bg-white/5'} backdrop-blur-sm`}
            >
              <div className="flex items-center gap-4">
                <div className="text-3xl">{plan.icon}</div>
                <div className="flex flex-col text-left">
                  <span className="text-white font-extrabold text-lg">{prod.title}</span>
                  <span className="text-neutral-400 text-xs sm:text-sm font-medium pr-2">{prod.description}</span>
                  {isOwned && adsPlanExpiry && (
                    <span className="text-emerald-400 text-[10px] sm:text-xs font-bold mt-1">
                      Expires: {new Date(adsPlanExpiry).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => handlePurchase(prod.id)}
                disabled={isDisabled}
                className={`flex-none px-5 py-2.5 rounded-xl font-black text-sm tracking-wider flex items-center justify-center transition-all min-w-[90px] ${
                  statusText 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                    : plan.highlight 
                      ? 'bg-indigo-500 text-white hover:bg-indigo-400 active:scale-95 shadow-lg' 
                      : 'bg-white/15 text-white hover:bg-white/25 active:scale-95'
                }`}
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : (statusText || prod.price)}
              </button>
            </motion.div>
          );
        })}
      </div>
    );
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-neutral-950/80 backdrop-blur-xl"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex-none p-5 sm:p-6 pb-4 border-b border-neutral-800 bg-gradient-to-b from-neutral-800/50 to-transparent flex justify-between items-start">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
                <ShoppingCart className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400" />
                PREMIUM SHOP
              </h2>
              <p className="text-neutral-400 font-medium mt-1 text-sm">Enhance your puzzle experience</p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Wallet Display inside Shop */}
              <div className="hidden sm:flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-full border border-amber-500/30">
                <span className="text-base">🪙</span>
                <span className="text-amber-400 font-mono font-black text-sm">{coins.toLocaleString()}</span>
              </div>
              
              <button
                onClick={() => {
                  audio.playClick();
                  onClose();
                }}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="flex-none px-6 pt-4 flex gap-4">
             <button
                onClick={() => { audio.playClick(); setActiveTab('coins'); }}
                className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'coins' ? 'border-amber-400 text-amber-400' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}
             >
                <span className="flex items-center gap-2"><Sparkles className="w-4 h-4"/> Coin Packs</span>
             </button>
             <button
                onClick={() => { audio.playClick(); setActiveTab('ads'); }}
                className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-all ${activeTab === 'ads' ? 'border-indigo-400 text-indigo-400' : 'border-transparent text-neutral-500 hover:text-neutral-300'}`}
             >
                <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Remove Ads</span>
             </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar relative">
             <AnimatePresence mode="wait">
               {activeTab === 'coins' ? (
                 <motion.div
                   key="coins"
                   initial={{ opacity: 0, x: -20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: 20 }}
                 >
                   {renderCoinPacks()}
                 </motion.div>
               ) : (
                 <motion.div
                   key="ads"
                   initial={{ opacity: 0, x: 20 }}
                   animate={{ opacity: 1, x: 0 }}
                   exit={{ opacity: 0, x: -20 }}
                 >
                   {/* Info Box */}
                   <div className="bg-sky-900/20 border border-sky-500/20 rounded-2xl p-4 mb-4 flex gap-3 text-sky-200 text-sm">
                      <Zap className="w-5 h-5 flex-none text-sky-400 mt-0.5" />
                      <p>Enjoy uninterrupted gameplay! <strong>Banner and Interstitial ads</strong> will be removed. Rewarded video ads will remain available if you choose to watch them for extra coins.</p>
                   </div>
                   {renderAdsPlans()}
                 </motion.div>
               )}
             </AnimatePresence>
          </div>

          {/* Footer - Restore Purchases */}
          <div className="flex-none p-4 sm:p-5 bg-neutral-950/50 border-t border-neutral-800 flex justify-center">
             <button
               onClick={handleRestore}
               disabled={isRestoring || isProcessingId !== null}
               className="flex items-center gap-2 text-neutral-400 hover:text-white text-xs sm:text-sm font-bold uppercase tracking-widest transition-colors py-2 px-4 rounded-lg hover:bg-white/5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
             >
               {isRestoring ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
               Restore Purchases
             </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
