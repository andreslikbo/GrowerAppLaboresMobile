import { getDatabase } from '../database';
import {
  SEED_LOTES,
  SEED_LABORES,
  SEED_CUADRILLAS,
  SEED_COLABORADORES,
} from '../seed';

export interface Lote {
  id: string;
  nombre: string;
  area: number | null;
}

export interface Labor {
  id: string;
  nombre: string;
  unidad: string | null;
  rendimiento_esperado: number | null;
}

export interface Colaborador {
  id: string;
  nombre: string;
  cuadrilla_id: string | null;
}

export interface Cuadrilla {
  id: string;
  nombre: string;
}

export async function getLotes(): Promise<Lote[]> {
  const db = await getDatabase();
  return db.getAllAsync<Lote>('SELECT * FROM lotes ORDER BY nombre');
}

export async function getLabores(): Promise<Labor[]> {
  const db = await getDatabase();
  return db.getAllAsync<Labor>('SELECT * FROM labores ORDER BY nombre');
}

export async function getColaboradores(): Promise<Colaborador[]> {
  const db = await getDatabase();
  return db.getAllAsync<Colaborador>('SELECT * FROM colaboradores ORDER BY nombre');
}

export async function getCuadrillas(): Promise<Cuadrilla[]> {
  const db = await getDatabase();
  return db.getAllAsync<Cuadrilla>('SELECT * FROM cuadrillas ORDER BY nombre');
}

export async function seedCatalogs(): Promise<void> {
  const db = await getDatabase();

  await db.execAsync('BEGIN TRANSACTION');
  try {
    for (const c of SEED_CUADRILLAS) {
      await db.runAsync(
        'INSERT OR REPLACE INTO cuadrillas (id, nombre) VALUES (?, ?)',
        [c.id, c.nombre]
      );
    }
    for (const l of SEED_LOTES) {
      await db.runAsync(
        'INSERT OR REPLACE INTO lotes (id, nombre, area) VALUES (?, ?, ?)',
        [l.id, l.nombre, l.area]
      );
    }
    for (const lab of SEED_LABORES) {
      await db.runAsync(
        'INSERT OR REPLACE INTO labores (id, nombre, unidad, rendimiento_esperado) VALUES (?, ?, ?, ?)',
        [lab.id, lab.nombre, lab.unidad, lab.rendimiento_esperado]
      );
    }
    for (const col of SEED_COLABORADORES) {
      await db.runAsync(
        'INSERT OR REPLACE INTO colaboradores (id, nombre, cuadrilla_id) VALUES (?, ?, ?)',
        [col.id, col.nombre, col.cuadrilla_id]
      );
    }
    await db.execAsync('COMMIT');
  } catch (e) {
    await db.execAsync('ROLLBACK');
    throw e;
  }
}

export async function countCatalogs(): Promise<number> {
  const db = await getDatabase();
  const r = await db.getFirstAsync<{ total: number }>(
    'SELECT (SELECT COUNT(*) FROM lotes) + (SELECT COUNT(*) FROM labores) + (SELECT COUNT(*) FROM colaboradores) + (SELECT COUNT(*) FROM cuadrillas) AS total'
  );
  return r?.total ?? 0;
}
