import { seedCatalogs } from '../db/repositories/catalogRepo';
import { getPendingLabores, markSynced } from '../db/repositories/laborRepo';

export interface PullResult {
  tables: string[];
  totalRecords: number;
}

export interface PushResult {
  synced: number;
}

export interface SyncService {
  pullCatalogs(onProgress?: (table: string) => void): Promise<PullResult>;
  pushCapturas(onProgress?: (done: number, total: number) => void): Promise<PushResult>;
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const syncService: SyncService = {
  async pullCatalogs(onProgress) {
    const tables = ['cuadrillas', 'lotes', 'labores', 'colaboradores'];

    for (const table of tables) {
      onProgress?.(table);
      await delay(400);
    }

    await seedCatalogs();

    return {
      tables,
      totalRecords:
        6 + // lotes
        8 + // labores
        3 + // cuadrillas
        8,  // colaboradores
    };
  },

  async pushCapturas(onProgress) {
    const pending = await getPendingLabores();
    const total = pending.length;

    for (let i = 0; i < pending.length; i++) {
      await delay(300);
      await markSynced([pending[i].id]);
      onProgress?.(i + 1, total);
    }

    return { synced: total };
  },
};
