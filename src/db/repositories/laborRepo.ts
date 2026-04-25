import { getDatabase } from '../database';

export interface LaborCapturada {
  id: string;
  lote_id: string;
  lote_nombre?: string;
  labor_id: string;
  labor_nombre?: string;
  labor_unidad?: string;
  colaborador_id: string | null;
  colaborador_nombre?: string | null;
  cuadrilla_id: string | null;
  cuadrilla_nombre?: string | null;
  cantidad: number;
  latitud: number | null;
  longitud: number | null;
  accuracy: number | null;
  accuracy_flag: 'HIGH' | 'LOW' | null;
  capturado_en: string;
  usuario_id: number;
  sync_status: 'PENDING' | 'SYNCED';
  synced_at: string | null;
}

export interface InsertLaborPayload {
  id: string;
  lote_id: string;
  labor_id: string;
  colaborador_id: string | null;
  cuadrilla_id: string | null;
  cantidad: number;
  latitud: number | null;
  longitud: number | null;
  accuracy: number | null;
  accuracy_flag: 'HIGH' | 'LOW' | null;
  usuario_id: number;
}

export interface LaborFilter {
  lote_id?: string;
  labor_id?: string;
  colaborador_id?: string;
  cuadrilla_id?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}

export async function insertLabor(payload: InsertLaborPayload): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO labores_capturadas
      (id, lote_id, labor_id, colaborador_id, cuadrilla_id, cantidad,
       latitud, longitud, accuracy, accuracy_flag, capturado_en, usuario_id, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
    [
      payload.id,
      payload.lote_id,
      payload.labor_id,
      payload.colaborador_id,
      payload.cuadrilla_id,
      payload.cantidad,
      payload.latitud,
      payload.longitud,
      payload.accuracy,
      payload.accuracy_flag,
      new Date().toISOString(),
      payload.usuario_id,
    ]
  );
}

export async function getLaboresWithFilter(filter: LaborFilter): Promise<LaborCapturada[]> {
  const db = await getDatabase();
  let where = 'WHERE 1=1';
  const params: (string | number)[] = [];

  if (filter.lote_id) { where += ' AND lc.lote_id = ?'; params.push(filter.lote_id); }
  if (filter.labor_id) { where += ' AND lc.labor_id = ?'; params.push(filter.labor_id); }
  if (filter.colaborador_id) { where += ' AND lc.colaborador_id = ?'; params.push(filter.colaborador_id); }
  if (filter.cuadrilla_id) { where += ' AND lc.cuadrilla_id = ?'; params.push(filter.cuadrilla_id); }
  if (filter.fecha_desde) { where += ' AND lc.capturado_en >= ?'; params.push(filter.fecha_desde); }
  if (filter.fecha_hasta) { where += ' AND lc.capturado_en <= ?'; params.push(filter.fecha_hasta + 'T23:59:59'); }

  return db.getAllAsync<LaborCapturada>(
    `SELECT lc.*,
       lo.nombre AS lote_nombre,
       lab.nombre AS labor_nombre, lab.unidad AS labor_unidad,
       col.nombre AS colaborador_nombre,
       cua.nombre AS cuadrilla_nombre
     FROM labores_capturadas lc
     LEFT JOIN lotes lo ON lo.id = lc.lote_id
     LEFT JOIN labores lab ON lab.id = lc.labor_id
     LEFT JOIN colaboradores col ON col.id = lc.colaborador_id
     LEFT JOIN cuadrillas cua ON cua.id = lc.cuadrilla_id
     ${where}
     ORDER BY lc.capturado_en DESC`,
    params
  );
}

export async function getPendingCount(): Promise<number> {
  const db = await getDatabase();
  const r = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM labores_capturadas WHERE sync_status = 'PENDING'"
  );
  return r?.count ?? 0;
}

export async function getPendingLabores(): Promise<LaborCapturada[]> {
  const db = await getDatabase();
  return db.getAllAsync<LaborCapturada>(
    "SELECT * FROM labores_capturadas WHERE sync_status = 'PENDING' ORDER BY capturado_en"
  );
}

export async function markSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDatabase();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(
    `UPDATE labores_capturadas SET sync_status = 'SYNCED', synced_at = ? WHERE id IN (${placeholders})`,
    [new Date().toISOString(), ...ids]
  );
}

export async function getTodayStats(): Promise<{ count: number; totalCantidad: number; totalRendimiento: number }> {
  const db = await getDatabase();
  const hoy = new Date().toISOString().slice(0, 10);
  const r = await db.getFirstAsync<{
    count: number;
    totalCantidad: number;
    totalRendimiento: number;
  }>(
    `SELECT
       COUNT(lc.id) AS count,
       COALESCE(SUM(lc.cantidad), 0) AS totalCantidad,
       COALESCE(SUM(lab.rendimiento_esperado), 0) AS totalRendimiento
     FROM labores_capturadas lc
     LEFT JOIN labores lab ON lab.id = lc.labor_id
     WHERE DATE(lc.capturado_en) = ?`,
    [hoy]
  );
  return r ?? { count: 0, totalCantidad: 0, totalRendimiento: 0 };
}

export async function clearAllData(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    DELETE FROM labores_capturadas;
    DELETE FROM lotes;
    DELETE FROM labores;
    DELETE FROM colaboradores;
    DELETE FROM cuadrillas;
  `);
}
