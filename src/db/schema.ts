export const CREATE_TABLES = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS lotes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  area REAL
);

CREATE TABLE IF NOT EXISTS labores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  unidad TEXT,
  rendimiento_esperado REAL
);

CREATE TABLE IF NOT EXISTS colaboradores (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  cuadrilla_id TEXT
);

CREATE TABLE IF NOT EXISTS cuadrillas (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS labores_capturadas (
  id TEXT PRIMARY KEY,
  lote_id TEXT NOT NULL,
  labor_id TEXT NOT NULL,
  colaborador_id TEXT,
  cuadrilla_id TEXT,
  cantidad REAL NOT NULL,
  latitud REAL,
  longitud REAL,
  accuracy REAL,
  accuracy_flag TEXT,
  capturado_en TEXT NOT NULL,
  usuario_id INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'PENDING',
  synced_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_lc_sync ON labores_capturadas(sync_status);
CREATE INDEX IF NOT EXISTS idx_lc_fecha ON labores_capturadas(capturado_en);
`;

export const CREATE_CORTES_TABLE = `
CREATE TABLE IF NOT EXISTS cortes_capturadas (
  id TEXT PRIMARY KEY,
  lote_id TEXT NOT NULL,
  colaborador_id TEXT,
  cuadrilla_id TEXT,
  cantidad_ton REAL NOT NULL,
  latitud REAL,
  longitud REAL,
  accuracy REAL,
  accuracy_flag TEXT,
  capturado_en TEXT NOT NULL,
  usuario_id INTEGER NOT NULL,
  sync_status TEXT DEFAULT 'PENDING',
  synced_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_cc_sync ON cortes_capturadas(sync_status);
CREATE INDEX IF NOT EXISTS idx_cc_fecha ON cortes_capturadas(capturado_en);
`;
