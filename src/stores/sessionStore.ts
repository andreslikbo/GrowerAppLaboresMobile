import { create } from 'zustand';
import { getTodayStats } from '../db/repositories/laborRepo';
import { getPendingCount } from '../db/repositories/laborRepo';

interface SessionState {
  countHoy: number;
  totalCantidadHoy: number;
  totalRendimientoHoy: number;
  pendingCount: number;
  refresh: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  countHoy: 0,
  totalCantidadHoy: 0,
  totalRendimientoHoy: 0,
  pendingCount: 0,

  refresh: async () => {
    const [stats, pending] = await Promise.all([getTodayStats(), getPendingCount()]);
    set({
      countHoy: stats.count,
      totalCantidadHoy: stats.totalCantidad,
      totalRendimientoHoy: stats.totalRendimiento,
      pendingCount: pending,
    });
  },
}));
