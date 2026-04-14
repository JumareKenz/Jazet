'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDesignStore } from '@/store/design';
import { useOrderStore, formatNaira } from '@/store/order';
import { GarmentSilhouette } from '@/components/design/GarmentSilhouette';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { getApiError } from '@/lib/api';

const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT - Abuja','Gombe',
  'Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos',
  'Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto',
  'Taraba','Yobe','Zamfara',
];

function SummaryContent() {
  const router = useRouter();
  const params = useSearchParams();
  const designId = params.get('designId');

  const { currentConfig, savedDesign } = useDesignStore();
  const { pricing, fetchPricing, createOrder, isLoading } = useOrderStore();

  const [expressDelivery, setExpressDelivery] = useState(false);
  const [address, setAddress] = useState({
    fullName: '', phone: '+234', street: '', city: '', state: '', landmark: '',
  });
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');

  const activeDesignId = designId ?? savedDesign?.id;

  useEffect(() => {
    if (activeDesignId) fetchPricing(activeDesignId, expressDelivery);
  }, [activeDesignId, expressDelivery, fetchPricing]);

  function setField(key: string, val: string) {
    setAddress((a) => ({ ...a, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }));
  }

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!address.fullName.trim()) errs.fullName = 'Required';
    if (!/^\+234\d{10}$/.test(address.phone)) errs.phone = 'Enter valid Nigerian number (+234XXXXXXXXXX)';
    if (!address.street.trim()) errs.street = 'Required';
    if (!address.city.trim()) errs.city = 'Required';
    if (!address.state) errs.state = 'Select a state';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleConfirmAndPay() {
    if (!validate() || !activeDesignId) return;
    setSubmitError('');
    try {
      const { authorizationUrl } = await createOrder({
        designId: activeDesignId,
        deliveryAddress: address,
        specialInstructions: specialInstructions || undefined,
        expressDelivery,
      });
      // Redirect to Paystack hosted checkout
      window.location.href = authorizationUrl;
    } catch (err) {
      setSubmitError(getApiError(err));
    }
  }

  if (!activeDesignId) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-ivory/40 mb-4">No design selected.</p>
          <Button onClick={() => router.push('/design')}>Go to Design Studio</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-2">Checkout</p>
          <h1 className="font-cinzel text-4xl text-ivory">Order Summary</h1>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left — Design summary + address */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-6">

            {/* Design card */}
            <div className="glass-card rounded-2xl border border-white/5 p-6">
              <div className="flex gap-5 items-start">
                <div className="w-24 h-28 flex-shrink-0 bg-midnight/50 rounded-xl overflow-hidden flex items-center justify-center">
                  <GarmentSilhouette config={currentConfig} className="h-24 w-16" animated={false} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gold-pure text-xs font-cinzel tracking-widest uppercase mb-1">
                    {currentConfig.garmentType ?? 'Custom Garment'}
                  </p>
                  <p className="text-ivory font-cinzel text-lg mb-3">
                    {pricing?.garmentName ?? '—'}
                  </p>
                  <div className="space-y-1">
                    {[
                      ['Fabric', currentConfig.primaryFabric],
                      ['Colour', currentConfig.primaryColor],
                      ['Embroidery', currentConfig.embroideryStyle],
                      ['Neckline', currentConfig.neckline],
                    ].filter(([, v]) => v).map(([label, val]) => (
                      <div key={label} className="flex gap-2 text-xs">
                        <span className="text-ivory/30 w-20">{label}</span>
                        <span className="text-ivory/70">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery address */}
            <div className="glass-card rounded-2xl border border-white/5 p-6 space-y-4">
              <p className="font-cinzel text-xs text-ivory/40 uppercase tracking-widest mb-2">Delivery Address</p>
              <Input label="Full Name" value={address.fullName} onChange={(e) => setField('fullName', e.target.value)} error={errors.fullName} />
              <Input label="Phone Number" value={address.phone} onChange={(e) => setField('phone', e.target.value)} error={errors.phone} placeholder="+234XXXXXXXXXX" />
              <Input label="Street Address" value={address.street} onChange={(e) => setField('street', e.target.value)} error={errors.street} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" value={address.city} onChange={(e) => setField('city', e.target.value)} error={errors.city} />
                <div>
                  <div className="relative">
                    <select
                      value={address.state}
                      onChange={(e) => setField('state', e.target.value)}
                      className="w-full bg-transparent border-b border-white/20 focus:border-gold-pure text-ivory text-sm py-3 focus:outline-none appearance-none cursor-pointer transition-colors"
                    >
                      <option value="" className="bg-midnight">State</option>
                      {NIGERIAN_STATES.map((s) => (
                        <option key={s} value={s} className="bg-midnight">{s}</option>
                      ))}
                    </select>
                    {errors.state && <p className="text-red-400 text-xs mt-1">{errors.state}</p>}
                  </div>
                </div>
              </div>
              <Input label="Landmark (optional)" value={address.landmark} onChange={(e) => setField('landmark', e.target.value)} />
            </div>

            {/* Special instructions */}
            <div className="glass-card rounded-2xl border border-white/5 p-6">
              <p className="font-cinzel text-xs text-ivory/40 uppercase tracking-widest mb-4">Special Instructions</p>
              <textarea
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any specific tailoring notes, preferred fit adjustments, colour nuances…"
                rows={3}
                className="w-full bg-transparent border-b border-white/15 focus:border-gold-pure/40 text-ivory/80 placeholder-ivory/20 text-sm py-2 focus:outline-none resize-none transition-colors"
              />
            </div>
          </motion.div>

          {/* Right — Pricing breakdown + CTA */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="space-y-5">

            {/* Pricing */}
            <div className="glass-card rounded-2xl border border-white/5 p-6">
              <p className="font-cinzel text-xs text-ivory/40 uppercase tracking-widest mb-5">Price Breakdown</p>

              {pricing ? (
                <div className="space-y-3">
                  {[
                    { label: `${pricing.garmentName} (base)`, amount: pricing.basePrice },
                    pricing.fabricSurcharge > 0 && { label: `${pricing.fabricLabel} fabric`, amount: pricing.fabricSurcharge },
                    pricing.embroiderySurcharge > 0 && { label: `${pricing.embroideryLabel} embroidery`, amount: pricing.embroiderySurcharge },
                    pricing.expressDelivery && { label: 'Express delivery', amount: pricing.deliveryFee },
                  ].filter(Boolean).map((item) => {
                    const { label, amount } = item as { label: string; amount: number };
                    return (
                      <div key={label} className="flex items-center justify-between text-sm">
                        <span className="text-ivory/50">{label}</span>
                        <span className="text-ivory tabular-nums">{formatNaira(amount)}</span>
                      </div>
                    );
                  })}

                  <div className="border-t border-white/8 pt-4 mt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-cinzel text-ivory">Total</span>
                      <span className="font-cinzel text-gold-pure text-xl tabular-nums">{formatNaira(pricing.total)}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {[1,2,3].map((i) => <div key={i} className="h-4 bg-white/5 rounded animate-pulse" />)}
                </div>
              )}
            </div>

            {/* Express delivery toggle */}
            <div className="glass-card rounded-2xl border border-white/5 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-ivory text-sm font-medium">Express Delivery</p>
                  <p className="text-ivory/40 text-xs mt-0.5">Ready in 7 days · +{formatNaira(5000)}</p>
                </div>
                <button
                  onClick={() => setExpressDelivery((v) => !v)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${expressDelivery ? 'bg-gold-pure' : 'bg-white/10'}`}
                >
                  <motion.div
                    className="absolute top-1 w-4 h-4 rounded-full bg-white"
                    animate={{ left: expressDelivery ? 24 : 4 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </button>
              </div>
              {!expressDelivery && (
                <p className="text-ivory/25 text-xs mt-3">Standard delivery: 21 days</p>
              )}
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: '🔒', label: 'Secure Payment', sub: 'Paystack encrypted' },
                { icon: '✂️', label: 'Expert Tailoring', sub: 'Certified tailors' },
                { icon: '↩️', label: 'Fit Guarantee', sub: 'Free alterations' },
              ].map((t) => (
                <div key={t.label} className="glass-card rounded-xl p-3 border border-white/5 text-center">
                  <p className="text-base mb-1">{t.icon}</p>
                  <p className="text-ivory/60 text-[10px] font-medium">{t.label}</p>
                  <p className="text-ivory/30 text-[9px]">{t.sub}</p>
                </div>
              ))}
            </div>

            {submitError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {submitError}
              </div>
            )}

            {/* CTA */}
            <motion.button
              onClick={handleConfirmAndPay}
              disabled={isLoading || !pricing}
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(201,168,76,0)',
                  '0 0 25px 8px rgba(201,168,76,0.2)',
                  '0 0 0 0 rgba(201,168,76,0)',
                ],
              }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="w-full py-4 bg-gold-pure disabled:opacity-40 disabled:cursor-not-allowed text-obsidian font-cinzel text-sm tracking-widest uppercase rounded-2xl"
            >
              {isLoading ? 'Processing…' : `Confirm & Pay ${pricing ? formatNaira(pricing.total) : ''}`}
            </motion.button>

            <p className="text-ivory/20 text-xs text-center">
              You'll be securely redirected to Paystack to complete payment.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default function SummaryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" /></div>}>
      <SummaryContent />
    </Suspense>
  );
}
