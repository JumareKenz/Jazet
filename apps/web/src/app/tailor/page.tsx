'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { api, authApi, getApiError } from '@/lib/api';
import { formatNaira } from '@/store/order';
import type { DesignConfig } from '@/store/design';

interface TailorOrder {
  id: string;
  status: string;
  productionStage?: string;
  totalAmount: number;
  estimatedDelivery?: string;
  createdAt: string;
  specialInstructions?: string;
  deliveryAddress: { fullName: string; city: string; state: string };
  user: { firstName: string; lastName: string; phone: string };
  design: {
    config: DesignConfig;
    garment: { name: string };
  };
}

const STAGE_BUTTONS = [
  { stage: 'CUT',           label: 'Mark as Cut',      color: 'bg-amber-500/20 text-amber-400 border-amber-500/30 hover:bg-amber-500/30' },
  { stage: 'SEWN',          label: 'Mark as Sewn',     color: 'bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30' },
  { stage: 'QUALITY_CHECK', label: 'QC Complete',      color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/30' },
  { stage: 'READY',         label: 'Ready to Ship',    color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30' },
];

const STAGE_ORDER = ['CUT', 'SEWN', 'QUALITY_CHECK', 'READY'];

export default function TailorDashboard() {
  const router = useRouter();
  const { user, loading } = useAuthStore();
  const [orders, setOrders] = useState<TailorOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) { router.replace('/auth/login'); return; }
    if (user) {
      api.get<{ data: TailorOrder[] }>('/tailor/orders')
        .then((res) => setOrders(res.data.data))
        .catch((err) => setError(getApiError(err)))
        .finally(() => setIsLoading(false));
    }
  }, [user, loading, router]);

  async function advanceStage(orderId: string, currentStage?: string) {
    const currentIdx = currentStage ? STAGE_ORDER.indexOf(currentStage) : -1;
    const nextStage = STAGE_ORDER[currentIdx + 1];
    if (!nextStage) return;

    setUpdatingId(orderId);
    try {
      await api.patch(`/tailor/orders/${orderId}/stage`, {
        productionStage: nextStage,
        status: nextStage === 'READY' ? undefined : 'IN_PRODUCTION',
      });
      setOrders((prev) =>
        prev.map((o) => o.id === orderId ? { ...o, productionStage: nextStage } : o),
      );
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading || isLoading) return <div className="min-h-screen bg-obsidian flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" /></div>;

  const activeOrders = orders.filter((o) => o.status !== 'SHIPPED' && o.status !== 'DELIVERED');
  const totalEarnings = orders.reduce((s, o) => s + o.totalAmount * 0.6, 0); // 60% tailor commission

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-2">Tailor Portal</p>
          <h1 className="font-cinzel text-4xl text-ivory">My Dashboard</h1>
          <p className="text-ivory/40 text-sm mt-1">Welcome, {user?.firstName}</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Active Orders', value: activeOrders.length },
            { label: 'Total Orders', value: orders.length },
            { label: 'Est. Earnings', value: formatNaira(totalEarnings) },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="glass-card rounded-2xl border border-white/5 p-5 text-center">
              <p className="font-cinzel text-2xl text-ivory mb-1">{s.value}</p>
              <p className="text-ivory/40 text-xs">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {error && <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

        {/* Order queue */}
        <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest mb-4">Order Queue</p>

        {activeOrders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-4">✂️</p>
            <p className="font-cinzel text-xl text-ivory mb-2">No active orders</p>
            <p className="text-ivory/40 text-sm">New orders will appear here when assigned to you.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeOrders.map((order, i) => {
              const config = order.design.config;
              const currentStageIdx = order.productionStage ? STAGE_ORDER.indexOf(order.productionStage) : -1;
              const nextBtn = STAGE_BUTTONS[currentStageIdx + 1];
              const daysLeft = order.estimatedDelivery
                ? Math.ceil((new Date(order.estimatedDelivery).getTime() - Date.now()) / 86400000)
                : null;

              return (
                <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  className="glass-card rounded-2xl border border-white/5 p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-5">
                    <div>
                      <p className="font-cinzel text-ivory text-sm">
                        {order.design.garment.name} · {config.primaryColor} {config.primaryFabric}
                      </p>
                      <p className="text-ivory/40 text-xs mt-0.5">
                        {order.user.firstName} {order.user.lastName} · {order.deliveryAddress.city}, {order.deliveryAddress.state}
                      </p>
                    </div>
                    <div className="text-right">
                      {daysLeft !== null && (
                        <p className={`font-cinzel text-sm ${daysLeft <= 3 ? 'text-red-400' : daysLeft <= 7 ? 'text-amber-400' : 'text-ivory/60'}`}>
                          {daysLeft}d left
                        </p>
                      )}
                      <p className="text-ivory/30 text-xs">{formatNaira(order.totalAmount * 0.6)}</p>
                    </div>
                  </div>

                  {/* Spec summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                    {[
                      { label: 'Embroidery', value: config.embroideryStyle },
                      { label: 'Neckline', value: config.neckline },
                      { label: 'Sleeves', value: config.sleeveStyle },
                      { label: 'Length', value: config.garmentLength },
                    ].map(({ label, value }) => value ? (
                      <div key={label} className="bg-white/3 rounded-xl px-3 py-2">
                        <p className="text-ivory/30 text-[10px] mb-0.5">{label}</p>
                        <p className="text-ivory/70 text-xs">{value}</p>
                      </div>
                    ) : null)}
                  </div>

                  {/* Special instructions */}
                  {order.specialInstructions && (
                    <div className="bg-gold-pure/5 border border-gold-pure/10 rounded-xl px-4 py-3 mb-5">
                      <p className="text-gold-pure/70 text-xs font-medium mb-1">Customer Notes</p>
                      <p className="text-ivory/60 text-sm">{order.specialInstructions}</p>
                    </div>
                  )}

                  {/* Stage progress */}
                  <div className="flex gap-1.5 mb-4">
                    {STAGE_ORDER.map((s, idx) => (
                      <div key={s} className={`flex-1 h-1 rounded-full transition-all ${
                        idx <= currentStageIdx ? 'bg-gold-pure' : 'bg-white/8'
                      }`} />
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-ivory/30 text-xs">
                      Stage: <span className="text-ivory/60">{order.productionStage?.replace('_', ' ') ?? 'Not started'}</span>
                    </p>

                    {nextBtn && (
                      <button
                        onClick={() => advanceStage(order.id, order.productionStage)}
                        disabled={updatingId === order.id}
                        className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all disabled:opacity-50 ${nextBtn.color}`}
                      >
                        {updatingId === order.id ? 'Updating…' : nextBtn.label}
                      </button>
                    )}
                    {!nextBtn && currentStageIdx === STAGE_ORDER.length - 1 && (
                      <span className="text-emerald-400 text-xs font-medium">Ready to ship ✓</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
