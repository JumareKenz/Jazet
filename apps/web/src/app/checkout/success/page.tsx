'use client';

import { useEffect, useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { useOrderStore } from '@/store/order';
import confetti from 'canvas-confetti';

function SuccessContent() {
  const router = useRouter();
  const params = useSearchParams();
  const reference = params.get('reference') ?? params.get('trxref');

  const { verifyPayment, currentOrder, fetchOrder } = useOrderStore();

  type VerifyStatus = 'verifying' | 'success' | 'failed' | 'abandoned';
  const [status, setStatus] = useState<VerifyStatus>('verifying');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [confettiFired, setConfettiFired] = useState(false);

  useEffect(() => {
    if (!reference) { setStatus('failed'); return; }

    verifyPayment(reference)
      .then(({ status: s, orderId: oid }) => {
        if (s === 'success') {
          setStatus('success');
          setOrderId(oid);
          if (oid) fetchOrder(oid);
        } else {
          setStatus(s as VerifyStatus);
        }
      })
      .catch(() => setStatus('failed'));
  }, [reference, verifyPayment, fetchOrder]);

  // Fire confetti once payment confirmed
  useEffect(() => {
    if (status === 'success' && !confettiFired) {
      setConfettiFired(true);
      // Gold confetti burst
      const colors = ['#C9A84C', '#E8C96A', '#F5F0E8', '#8B6914'];
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 }, colors });
      setTimeout(() => confetti({ particleCount: 60, spread: 120, origin: { y: 0.3 }, colors }), 400);
    }
  }, [status, confettiFired]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-gold-pure border-t-transparent rounded-full animate-spin mb-6" />
        <p className="font-cinzel text-ivory text-xl">Confirming payment…</p>
        <p className="text-ivory/40 text-sm mt-2">Please wait, this takes a moment.</p>
      </div>
    );
  }

  if (status !== 'success') {
    return (
      <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-red-400" viewBox="0 0 24 24" fill="none">
            <path d="M12 9v4M12 17h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <h2 className="font-cinzel text-3xl text-ivory mb-3">Payment {status === 'abandoned' ? 'Cancelled' : 'Failed'}</h2>
        <p className="text-ivory/50 font-cormorant text-lg mb-8 max-w-sm">
          {status === 'abandoned'
            ? 'You closed the payment window. Your order has not been placed.'
            : 'Your payment could not be processed. No charge was made.'}
        </p>
        <button onClick={() => router.back()}
          className="px-8 py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl">
          Try Again
        </button>
      </div>
    );
  }

  // Success
  const orderRef = `JZ-${orderId?.slice(-8).toUpperCase() ?? '——'}`;

  return (
    <div className="min-h-screen bg-obsidian flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="text-center max-w-md w-full"
      >
        {/* Animated checkmark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 10, delay: 0.2 }}
          className="w-24 h-24 rounded-full bg-gold-pure/15 border border-gold-pure/40 flex items-center justify-center mx-auto mb-8"
        >
          <svg className="w-12 h-12 text-gold-pure" viewBox="0 0 48 48" fill="none">
            <motion.path
              d="M10 24l10 10L38 14"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            />
          </svg>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <p className="text-gold-pure font-cinzel text-xs tracking-[0.4em] uppercase mb-3">Order Confirmed</p>
          <h1 className="font-cinzel text-4xl text-ivory mb-3">Your Journey Begins</h1>
          <p className="text-ivory/50 font-cormorant text-xl leading-relaxed mb-8">
            Your custom garment is now in the hands of a certified Jazet tailor. We'll keep you updated every step of the way.
          </p>
        </motion.div>

        {/* Order reference */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="glass-card rounded-2xl border border-gold-pure/15 p-5 mb-8"
        >
          <p className="text-ivory/40 text-xs mb-1">Order Reference</p>
          <p className="font-cinzel text-gold-pure text-2xl tracking-widest">{orderRef}</p>
          <p className="text-ivory/30 text-xs mt-2">Save this for your records</p>
        </motion.div>

        {/* What happens next */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="glass-card rounded-2xl border border-white/5 p-5 mb-8 text-left space-y-3"
        >
          <p className="font-cinzel text-xs text-ivory/30 uppercase tracking-widest mb-3">What happens next</p>
          {[
            { step: '01', text: 'Your tailor reviews the design and measurements' },
            { step: '02', text: 'Fabric is sourced and cutting begins within 24 hours' },
            { step: '03', text: 'You receive WhatsApp updates at each production stage' },
            { step: '04', text: 'Garment is delivered to your door' },
          ].map(({ step, text }) => (
            <div key={step} className="flex gap-3 text-sm">
              <span className="text-gold-pure/50 font-cinzel w-6 flex-shrink-0">{step}</span>
              <span className="text-ivory/60">{text}</span>
            </div>
          ))}
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="flex flex-col gap-3"
        >
          {orderId && (
            <button
              onClick={() => router.push(`/orders/${orderId}`)}
              className="w-full py-3 bg-gold-pure text-obsidian font-cinzel text-xs tracking-widest uppercase rounded-xl"
            >
              Track My Order
            </button>
          )}
          <button
            onClick={() => router.push('/design')}
            className="w-full py-3 border border-white/10 hover:border-gold-pure/20 text-ivory/50 hover:text-ivory font-cinzel text-xs tracking-widest uppercase rounded-xl transition-all"
          >
            Design Another Garment
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian flex items-center justify-center"><div className="w-8 h-8 border-2 border-gold-pure border-t-transparent rounded-full animate-spin" /></div>}>
      <SuccessContent />
    </Suspense>
  );
}
