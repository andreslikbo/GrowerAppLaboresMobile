import { getDatabase } from '../database';

export interface CorteCapturado {
  id: string;
  lote_id: string;
  lote_nombre?: string;
  colaborador_id: string | null;
  colaborador_nombre?: string | null;
  cuadrilla_id: string | null;
  cuadrilla_nombre?: string | null;
  cantidad_ton: number;
  latitud: number | null;
  longitud: number | null;
  accuracy: number | null;
  accuracy_flag: 'HIGH' | 'LOW' | null;
  capturado_en: string;
  usuario_id: number;
  sync_status: 'PENDING' | 'SYNCED';
  synced_at: string | null;
}

export interface InsertCortePayload {
  id: string;
  lote_id: string;
  colaborador_id: string | null;
  cuadrilla_id: string | null;
  cantidad_ton: number;
  latitud: number | null;
  longitud: number | null;
  accuracy: number | null;
  accuracy_flag: 'HIGH' | 'LOW' | null;
  usuario_id: number;
}

export async function insertCorte(payload: InsertCortePayload): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO cortes_capturadas
      (id, lote_id, colaborador_id, cuadrilla_id, cantidad_ton,
       latitud, longitud, accuracy, accuracy_flag, capturado_en, usuario_id, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
    [
      payload.id,
      payload.lote_id,
      payload.colaborador_id,
      payload.cuadrilla_id,
      payload.cantidad_ton,
      payload.latitud,
      payload.longitud,
      payload.accuracy,
      payload.accuracy_flag,
      new Date().toISOString(),
      payload.usuario_id,
    ]
  );
}

export async function getPendingCortes(): Promise<CorteCapturado[]> {
  const db = await getDatabase();
  return db.getAllAsync<CorteCapturado>(
    "SELECT * FROM cortes_capturadas WHERE sync_status = 'PENDING' ORDER BY capturado_en"
  );
}

export async function markCortesSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE cortes_capturadas SET sync_status = 'SYNCED', synced_at = ? WHERE id IN (${placeholders})`,
    [new Date().toISOString(), ...ids]
  );
}
