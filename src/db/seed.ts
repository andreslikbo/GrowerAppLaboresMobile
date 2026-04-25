export const SEED_LOTES = [
  { id: 'L001', nombre: 'Lote 1 - Bloque A', area: 5.2 },
  { id: 'L002', nombre: 'Lote 2 - Bloque A', area: 4.8 },
  { id: 'L003', nombre: 'Lote 3 - Bloque B', area: 6.1 },
  { id: 'L004', nombre: 'Lote 4 - Bloque B', area: 5.5 },
  { id: 'L005', nombre: 'Lote 5 - Bloque C', area: 7.0 },
  { id: 'L006', nombre: 'Lote 6 - Bloque C', area: 4.3 },
];

export const SEED_LABORES = [
  { id: 'LAB001', nombre: 'Cosecha', unidad: 'racimos', rendimiento_esperado: 120 },
  { id: 'LAB002', nombre: 'Fertilización', unidad: 'kg', rendimiento_esperado: 250 },
  { id: 'LAB003', nombre: 'Control de malezas', unidad: 'palmas', rendimiento_esperado: 80 },
  { id: 'LAB004', nombre: 'Poda de hojas', unidad: 'palmas', rendimiento_esperado: 60 },
  { id: 'LAB005', nombre: 'Polinización asistida', unidad: 'palmas', rendimiento_esperado: 100 },
  { id: 'LAB006', nombre: 'Plateo', unidad: 'palmas', rendimiento_esperado: 90 },
  { id: 'LAB007', nombre: 'Castración', unidad: 'palmas', rendimiento_esperado: 70 },
  { id: 'LAB008', nombre: 'Aplicación fitosanitaria', unidad: 'litros', rendimiento_esperado: 50 },
];

export const SEED_CUADRILLAS = [
  { id: 'CUA001', nombre: 'Cuadrilla 1' },
  { id: 'CUA002', nombre: 'Cuadrilla 2' },
  { id: 'CUA003', nombre: 'Cuadrilla 3' },
];

export const SEED_COLABORADORES = [
  { id: 'COL001', nombre: 'Juan García', cuadrilla_id: 'CUA001' },
  { id: 'COL002', nombre: 'Pedro Martínez', cuadrilla_id: 'CUA001' },
  { id: 'COL003', nombre: 'Luis Rodríguez', cuadrilla_id: 'CUA002' },
  { id: 'COL004', nombre: 'Carlos López', cuadrilla_id: 'CUA002' },
  { id: 'COL005', nombre: 'Andrés Torres', cuadrilla_id: 'CUA003' },
  { id: 'COL006', nombre: 'Miguel Vargas', cuadrilla_id: 'CUA003' },
  { id: 'COL007', nombre: 'José Hernández', cuadrilla_id: 'CUA001' },
  { id: 'COL008', nombre: 'Ramón Díaz', cuadrilla_id: 'CUA002' },
];
