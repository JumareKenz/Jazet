'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useOrderStore, formatNaira } from '@/store/order';
import { useAuthStore } from '@/store/auth';
import { GarmentSilhouette } from '@/components/design/GarmentSilhouette';
import type { DesignConfig } from '@/store/design';

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  CONFIRMED: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  IN_PRODUCTION: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  QUALITY_CHECK: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  SHIPPED: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
  DELIVERED: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  ALTERATION: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  CANCELLED: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending Payment',
  CONFIRMED: 'Confirmed',
  IN_PRODUCTION: 'In Production',
  QUALITY_CHECK: 'Quality Check',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  ALTERATION: 'Alteration',
  CANCELLED: 'Cancelled',
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading } = useAuthStore();
  const { orders, fetchOrders, isLoading } = useOrderStore();

  useEffect(() => {
    if (!loading && !user) { router.replace('/auth/login?redirect=/orders'); return; }
    if (user) fetchOrders();
  }, [user, loading, router, fetchOrders]);

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-2">My Orders</p>
          <h1 className="font-cinzel text-4xl text-ivory">Order History</h1>
        </motion.div>

        {orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="w-16 h-16 rounded-2xl bg-gold-pure/8 border border-gold-pure/15 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-gold-pure/40" viewBox="0 0 24 24" fill="none">
                <path d="M3 6h2l3.6 7.59L7.5 16a1 1 0 001 1H19M7 6h14l-1.68 8.39a2 2 0 01-1.97 1.61H8.12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="font-cinzel text-2xl text-ivory mb-3">No orders yet</p>
            <p className="text-ivory/40 font-cormorant text-lg mb-8">Your bespoke journey starts in the Design Studio.</p>
            <button
              onClick={() => router.push('/design')}
              className="px-8 py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl"
            >
              Design Your First Garment
            </button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => {
              const config = (order.design?.config ?? {}) as DesignConfig;
              const statusColor = STATUS_COLORS[order.status] ?? 'text-ivory/40 bg-white/5 border-white/10';
              const deliveryDate = order.estimatedDelivery
                ? new Date(order.estimatedDelivery).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
                : null;

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => router.push(`/orders/${order.id}`)}
                  className="glass-card rounded-2xl border border-white/5 hover:border-gold-pure/20 transition-all cursor-pointer p-5"
                >
                  <div className="flex gap-5 items-center">
                    {/* Garment thumbnail */}
                    <div className="w-16 h-20 bg-midnight/50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <GarmentSilhouette config={config} className="h-16 w-12" animated={false} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <p className="font-cinzel text-ivory text-sm">
                            {order.design?.garment?.name ?? config.garmentType ?? 'Custom Garment'}
                          </p>
                          <p className="text-ivory/30 text-xs mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium flex-shrink-0 ${statusColor}`}>
                          {STATUS_LABELS[order.status] ?? order.status}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex gap-3 text-xs text-ivory/40">
                          {config.primaryColor && <span>{config.primaryColor}</span>}
                          {config.primaryFabric && <span>· {config.primaryFabric}</span>}
                          {deliveryDate && <span>· Est. {deliveryDate}</span>}
                        </div>
                        <p className="font-cinzel text-gold-pure text-sm tabular-nums">
                          {formatNaira(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <svg className="w-4 h-4 text-ivory/20 flex-shrink-0" viewBox="0 0 16 16" fill="none">
                      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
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
