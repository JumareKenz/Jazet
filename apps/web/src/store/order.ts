import { create } from 'zustand';
import { api, authApi } from '@/lib/api';

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  landmark?: string;
}

export interface PricingBreakdown {
  garmentName: string;
  basePrice: number;
  embroideryLabel: string;
  embroiderySurcharge: number;
  fabricLabel: string;
  fabricSurcharge: number;
  expressDelivery: boolean;
  deliveryFee: number;
  total: number;
}

export interface Order {
  id: string;
  status: string;
  productionStage?: string;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
  estimatedDelivery?: string;
  paystackRef?: string;
  specialInstructions?: string;
  deliveryAddress: DeliveryAddress;
  design: {
    id: string;
    config: Record<string, unknown>;
    garment: { name: string; imageUrl: string };
  };
  tailor?: { id: string; name: string; location: string; phone?: string } | null;
  deliveryTracking?: {
    provider: string;
    trackingId: string;
    trackingUrl?: string;
    currentStatus?: string;
    events: Array<{ status: string; timestamp: string; note?: string }>;
  } | null;
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  pricing: PricingBreakdown | null;
  isLoading: boolean;
  error: string | null;

  fetchPricing: (designId: string, express: boolean) => Promise<void>;
  createOrder: (data: {
    designId: string;
    deliveryAddress: DeliveryAddress;
    specialInstructions?: string;
    expressDelivery: boolean;
  }) => Promise<{ orderId: string; authorizationUrl: string }>;
  verifyPayment: (reference: string) => Promise<{ status: string; orderId: string | null }>;
  fetchOrders: () => Promise<void>;
  fetchOrder: (id: string) => Promise<void>;
  setCurrentOrder: (order: Order | null) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  pricing: null,
  isLoading: false,
  error: null,

  fetchPricing: async (designId, express) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<{ data: PricingBreakdown }>(
        `/orders/pricing/${designId}?express=${express}`,
      );
      set({ pricing: res.data.data, isLoading: false });
    } catch {
      set({ isLoading: false, error: 'Failed to load pricing.' });
    }
  },

  createOrder: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{
        data: { order: Order; payment: { authorizationUrl: string; reference: string } };
      }>('/orders', data);
      const { order, payment } = res.data.data;
      set({ currentOrder: order, isLoading: false });
      return { orderId: order.id, authorizationUrl: payment.authorizationUrl };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create order.';
      set({ isLoading: false, error: msg });
      throw err;
    }
  },

  verifyPayment: async (reference) => {
    const res = await api.get<{ data: { status: string; orderId: string | null } }>(
      `/orders/verify/${reference}`,
    );
    return res.data.data;
  },

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<{ data: Order[] }>('/orders');
      set({ orders: res.data.data, isLoading: false });
    } catch {
      set({ isLoading: false, error: 'Failed to load orders.' });
    }
  },

  fetchOrder: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<{ data: Order }>(`/orders/${id}`);
      set({ currentOrder: res.data.data, isLoading: false });
    } catch {
      set({ isLoading: false, error: 'Order not found.' });
    }
  },

  setCurrentOrder: (order) => set({ currentOrder: order }),
}));

export function formatNaira(amount: number) {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
}
