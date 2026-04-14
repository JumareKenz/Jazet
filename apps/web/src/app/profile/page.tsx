'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { useMeasurementStore } from '@/store/measurement';
import { useOrderStore, formatNaira } from '@/store/order';
import { useDesignStore } from '@/store/design';
import { cmToInch } from '@/services/measurement';

const LOYALTY_TIERS = {
  BRONZE:   { label: 'Bronze',   min: 0,     max: 500,  color: 'text-amber-700',    bar: 'bg-amber-700' },
  SILVER:   { label: 'Silver',   min: 500,   max: 1500, color: 'text-slate-300',    bar: 'bg-slate-300' },
  GOLD:     { label: 'Gold',     min: 1500,  max: 4000, color: 'text-gold-pure',    bar: 'bg-gold-pure' },
  PLATINUM: { label: 'Platinum', min: 4000,  max: 4000, color: 'text-cyan-300',     bar: 'bg-cyan-300' },
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuthStore();
  const { passport, fetchPassport, unit, setUnit } = useMeasurementStore();
  const { orders, fetchOrders } = useOrderStore();
  const { designs, fetchDesigns } = useDesignStore();

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/auth/login?redirect=/profile'); return; }
    if (user) { fetchPassport(); fetchOrders(); fetchDesigns(); }
  }, [user, authLoading, router, fetchPassport, fetchOrders, fetchDesigns]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-obsidian flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" /></div>;
  }

  const loyaltyPoints = user.loyaltyPoints ?? 0;
  const loyaltyTier = (user.loyaltyTier ?? 'BRONZE') as keyof typeof LOYALTY_TIERS;
  const tier = LOYALTY_TIERS[loyaltyTier] ?? LOYALTY_TIERS.BRONZE;
  const nextTier = Object.values(LOYALTY_TIERS).find((t) => t.min > loyaltyPoints);
  const progress = nextTier
    ? ((loyaltyPoints - tier.min) / (tier.max - tier.min)) * 100
    : 100;

  function displayMeasurement(val?: number) {
    if (!val) return '—';
    const v = unit === 'in' ? cmToInch(val) : val;
    return `${v} ${unit}`;
  }

  const measurementFields = [
    { key: 'chest',        label: 'Chest' },
    { key: 'waist',        label: 'Waist' },
    { key: 'hips',         label: 'Hips' },
    { key: 'shoulderWidth',label: 'Shoulders' },
    { key: 'sleeveLength', label: 'Sleeve' },
    { key: 'neck',         label: 'Neck' },
    { key: 'thigh',        label: 'Thigh' },
    { key: 'height',       label: 'Height' },
  ];

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between">
          <div>
            <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-1">My Profile</p>
            <h1 className="font-cinzel text-4xl text-ivory">{user.firstName} {user.lastName}</h1>
            <p className="text-ivory/40 text-sm mt-1">{user.email}</p>
          </div>
          <button
            onClick={async () => { await logout(); router.push('/'); }}
            className="text-ivory/30 hover:text-ivory/60 text-sm transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Sign out
          </button>
        </motion.div>

        {/* Loyalty card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-2xl border border-gold-pure/15 p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-gold-pure/5 -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-ivory/40 text-xs mb-1">Loyalty Tier</p>
                <p className={`font-cinzel text-3xl ${tier.color}`}>{tier.label}</p>
              </div>
              <div className="text-right">
                <p className="text-ivory/40 text-xs mb-1">Points Balance</p>
                <p className="font-cinzel text-2xl text-ivory">{loyaltyPoints.toLocaleString()}</p>
              </div>
            </div>

            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
              <motion.div
                className={`h-full rounded-full ${tier.bar}`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, progress)}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
            </div>
            {nextTier ? (
              <p className="text-ivory/30 text-xs">{tier.max - loyaltyPoints} points to {nextTier.label}</p>
            ) : (
              <p className="text-gold-pure/60 text-xs">You've reached the highest tier 🏆</p>
            )}

            <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/5">
              {[
                { label: 'Free embroidery upgrade', pts: '500 pts' },
                { label: 'Premium fabric discount', pts: '1,000 pts' },
                { label: 'Express delivery free', pts: '300 pts' },
              ].map((r) => (
                <div key={r.label} className="text-center">
                  <p className="text-ivory/60 text-xs leading-tight">{r.label}</p>
                  <p className={`text-xs font-medium mt-1 ${tier.color}`}>{r.pts}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-4"
        >
          {[
            { label: 'Total Orders', value: orders.length },
            { label: 'Saved Designs', value: designs.length },
            { label: 'Total Spent', value: formatNaira(orders.reduce((s, o) => s + o.totalAmount, 0)) },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-xl border border-white/5 p-4 text-center">
              <p className="font-cinzel text-ivory text-xl mb-1">{stat.value}</p>
              <p className="text-ivory/40 text-xs">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Measurement Passport */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="glass-card rounded-2xl border border-white/5 p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest">Measurement Passport</p>
              {passport && (
                <p className="text-ivory/40 text-xs mt-1">
                  Updated {new Date(passport.updatedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                  {' · '}
                  <span className="text-gold-pure/60 capitalize">{passport.captureMethod.replace('_', ' ').toLowerCase()}</span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                {(['cm', 'in'] as const).map((u) => (
                  <button key={u} onClick={() => setUnit(u)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${unit === u ? 'bg-gold-pure text-obsidian' : 'bg-white/5 text-ivory/40'}`}>
                    {u}
                  </button>
                ))}
              </div>
              <button onClick={() => router.push('/measure')}
                className="text-gold-pure/70 hover:text-gold-pure text-xs font-cinzel tracking-wide transition-colors">
                {passport ? 'Update' : 'Add'}
              </button>
            </div>
          </div>

          {passport ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {measurementFields.map(({ key, label }) => (
                <div key={key} className="bg-white/3 rounded-xl p-3">
                  <p className="text-ivory/30 text-xs mb-1">{label}</p>
                  <p className="text-ivory text-sm font-medium tabular-nums">
                    {displayMeasurement((passport as unknown as Record<string, number>)[key])}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-ivory/30 text-sm mb-4">No measurements saved yet.</p>
              <button onClick={() => router.push('/measure')}
                className="px-6 py-2.5 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl">
                Add Measurements
              </button>
            </div>
          )}
        </motion.div>

        {/* Quick links */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="grid sm:grid-cols-2 gap-4">
          {[
            { label: 'Saved Designs', sub: `${designs.length} designs`, href: '/design', icon: '✦' },
            { label: 'Order History', sub: `${orders.length} orders`, href: '/orders', icon: '📋' },
            { label: 'Family Profiles', sub: `${passport?.familyProfiles?.length ?? 0} profiles`, href: '/measure', icon: '👪' },
            { label: 'Occasions', sub: 'Reminders & events', href: '/profile/occasions', icon: '📅' },
          ].map((link) => (
            <button key={link.href} onClick={() => router.push(link.href)}
              className="glass-card rounded-xl border border-white/5 hover:border-gold-pure/20 p-5 text-left flex items-center gap-4 transition-all group">
              <span className="text-xl">{link.icon}</span>
              <div className="flex-1">
                <p className="text-ivory text-sm font-medium group-hover:text-gold-pure transition-colors">{link.label}</p>
                <p className="text-ivory/30 text-xs mt-0.5">{link.sub}</p>
              </div>
              <svg className="w-4 h-4 text-ivory/20 group-hover:text-gold-pure/50 transition-colors" viewBox="0 0 16 16" fill="none">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
