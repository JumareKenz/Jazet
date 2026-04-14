'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import { useOrderStore, formatNaira } from '@/store/order';
import { useAuthStore } from '@/store/auth';
import { GarmentSilhouette } from '@/components/design/GarmentSilhouette';
import type { DesignConfig } from '@/store/design';

const STAGES = [
  { key: 'CONFIRMED',     label: 'Order Confirmed',      icon: '✓', desc: 'Payment received and tailor assigned' },
  { key: 'CUT',           label: 'Fabric Cut',           icon: '✂', desc: 'Fabric selected, measured and cut to your specs' },
  { key: 'SEWN',          label: 'Being Sewn',           icon: '🪡', desc: 'Your garment is being hand-tailored' },
  { key: 'QUALITY_CHECK', label: 'Quality Check',        icon: '✦', desc: 'Final inspection and finishing touches' },
  { key: 'SHIPPED',       label: 'Out for Delivery',     icon: '📦', desc: 'Your garment is on its way' },
];

const PRODUCTION_ORDER = ['CUT', 'SEWN', 'QUALITY_CHECK', 'READY'];

function getStageIndex(status: string, productionStage?: string): number {
  if (status === 'PENDING') return -1;
  if (status === 'CONFIRMED' && !productionStage) return 0;
  if (status === 'IN_PRODUCTION' || productionStage) {
    const prodIdx = productionStage ? PRODUCTION_ORDER.indexOf(productionStage) : -1;
    return 1 + Math.max(0, prodIdx);
  }
  if (status === 'QUALITY_CHECK') return 3;
  if (status === 'SHIPPED' || status === 'DELIVERED') return 4;
  return 0;
}

export default function OrderDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuthStore();
  const { currentOrder, fetchOrder, isLoading } = useOrderStore();

  useEffect(() => {
    if (!authLoading && !user) { router.replace('/auth/login'); return; }
    if (user && id) fetchOrder(id);
  }, [user, authLoading, id, router, fetchOrder]);

  if (authLoading || isLoading || !currentOrder) {
    return (
      <div className="min-h-screen bg-obsidian flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const order = currentOrder;
  const config = (order.design?.config ?? {}) as DesignConfig;
  const currentStageIdx = getStageIndex(order.status, order.productionStage);
  const isDelivered = order.status === 'DELIVERED';

  const deliveryDate = order.estimatedDelivery
    ? new Date(order.estimatedDelivery).toLocaleDateString('en-NG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  const orderRef = `JZ-${order.id.slice(-8).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-obsidian pt-20 pb-20 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button onClick={() => router.push('/orders')}
          className="flex items-center gap-2 text-ivory/40 hover:text-ivory/70 text-sm mb-8 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
            <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          All Orders
        </button>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-1">{orderRef}</p>
          <h1 className="font-cinzel text-3xl text-ivory mb-1">
            {order.design?.garment?.name ?? config.garmentType ?? 'Custom Garment'}
          </h1>
          <p className="text-ivory/40 text-sm">
            Ordered {new Date(order.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </motion.div>

        {/* Current stage hero */}
        {!isDelivered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="glass-card rounded-2xl border border-gold-pure/15 p-6 mb-6 text-center"
          >
            <p className="text-gold-pure font-cinzel text-xs tracking-[0.3em] uppercase mb-2">Current Status</p>
            <p className="font-cinzel text-ivory text-2xl mb-1">
              {STAGES[currentStageIdx]?.label ?? 'Processing'}
            </p>
            <p className="text-ivory/40 text-sm font-cormorant">
              {STAGES[currentStageIdx]?.desc ?? ''}
            </p>
            {deliveryDate && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-ivory/30 text-xs mb-1">Estimated Delivery</p>
                <p className="text-ivory font-cinzel text-sm">{deliveryDate}</p>
              </div>
            )}
          </motion.div>
        )}

        {isDelivered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl border border-emerald-400/20 p-6 mb-6 text-center"
          >
            <p className="text-emerald-400 font-cinzel text-2xl mb-2">Delivered ✓</p>
            <p className="text-ivory/50 font-cormorant text-lg">Enjoy your new look!</p>
          </motion.div>
        )}

        {/* Progress timeline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-2xl border border-white/5 p-6 mb-6"
        >
          <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest mb-6">Production Timeline</p>

          <div className="relative">
            {/* Vertical connector line */}
            <div className="absolute left-[18px] top-6 bottom-6 w-px bg-white/8" />
            <motion.div
              className="absolute left-[18px] top-6 w-px bg-gold-pure origin-top"
              initial={{ height: 0 }}
              animate={{ height: `${Math.min(100, (currentStageIdx / (STAGES.length - 1)) * 100)}%` }}
              transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
            />

            <div className="space-y-6">
              {STAGES.map((stage, i) => {
                const done = i < currentStageIdx;
                const active = i === currentStageIdx;
                const future = i > currentStageIdx;

                return (
                  <div key={stage.key} className="flex gap-4 items-start relative">
                    {/* Node */}
                    <div className={`w-9 h-9 rounded-full border flex items-center justify-center flex-shrink-0 text-sm z-10 transition-all ${
                      done ? 'bg-gold-pure border-gold-pure text-obsidian' :
                      active ? 'bg-gold-pure/20 border-gold-pure text-gold-pure' :
                      'bg-midnight border-white/10 text-ivory/20'
                    }`}>
                      {done ? (
                        <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8l4 4 6-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <span>{stage.icon}</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className={`pt-1.5 ${future ? 'opacity-30' : ''}`}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className={`text-sm font-medium ${active ? 'text-gold-pure' : done ? 'text-ivory' : 'text-ivory/40'}`}>
                          {stage.label}
                        </p>
                        {active && (
                          <motion.div
                            className="w-1.5 h-1.5 rounded-full bg-gold-pure"
                            animate={{ scale: [1, 1.5, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                          />
                        )}
                      </div>
                      <p className={`text-xs ${active ? 'text-ivory/60' : 'text-ivory/30'}`}>{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Design summary */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl border border-white/5 p-5 mb-6"
        >
          <div className="flex gap-4 items-center">
            <div className="w-16 h-20 bg-midnight/50 rounded-xl flex items-center justify-center flex-shrink-0">
              <GarmentSilhouette config={config} className="h-16 w-12" animated={false} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-cinzel text-ivory text-sm mb-2">{order.design?.garment?.name}</p>
              <div className="space-y-1">
                {[
                  ['Fabric', config.primaryFabric],
                  ['Colour', config.primaryColor],
                  ['Embroidery', config.embroideryStyle],
                  ['Tailor', order.tailor?.name],
                  ['Total', formatNaira(order.totalAmount)],
                ].filter(([, v]) => v).map(([label, val]) => (
                  <div key={label as string} className="flex gap-2 text-xs">
                    <span className="text-ivory/30 w-20">{label}</span>
                    <span className="text-ivory/60">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Delivery tracking events */}
        {order.deliveryTracking?.events && order.deliveryTracking.events.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl border border-white/5 p-6 mb-6"
          >
            <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest mb-4">Delivery Updates</p>
            <div className="space-y-3">
              {(order.deliveryTracking.events as Array<{ status: string; timestamp: string; note?: string }>).map((ev, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-gold-pure/60 flex-shrink-0 mt-1.5" />
                  <div>
                    <p className="text-ivory/70">{ev.status}</p>
                    <p className="text-ivory/30 text-xs mt-0.5">
                      {new Date(ev.timestamp).toLocaleString('en-NG')}
                      {ev.note ? ` · ${ev.note}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {order.deliveryTracking.trackingUrl && (
              <a href={order.deliveryTracking.trackingUrl} target="_blank" rel="noopener noreferrer"
                className="mt-4 flex items-center gap-2 text-gold-pure/70 hover:text-gold-pure text-sm transition-colors">
                Track on {order.deliveryTracking.provider}
                <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none">
                  <path d="M5 2h7v7M12 2L5 9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            )}
          </motion.div>
        )}

        {/* Actions */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-col gap-3">
          <button
            onClick={() => router.push(`/design/preview?id=${order.designId}`)}
            className="w-full py-3 glass-card border border-white/8 hover:border-gold-pure/20 text-ivory/60 hover:text-ivory font-cinzel text-xs tracking-widest uppercase rounded-xl transition-all"
          >
            View Design
          </button>
          {isDelivered && (
            <button
              onClick={() => router.push(`/design?reorder=${order.designId}`)}
              className="w-full py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl"
            >
              Reorder This Design
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}
