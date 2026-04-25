import React, { useCallback, useState } from 'react';
import { FlatList, Linking, StyleSheet, View } from 'react-native';
import {
  Chip,
  IconButton,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import {
  getLaboresWithFilter,
  type LaborCapturada,
  type LaborFilter,
} from '../db/repositories/laborRepo';
import {
  getLotes,
  getLabores,
  getColaboradores,
  getCuadrillas,
  type Lote,
  type Labor,
  type Colaborador,
  type Cuadrilla,
} from '../db/repositories/catalogRepo';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { formatNumber, formatDate } from '../utils/format';
import { COLORS } from '../theme/theme';

function ActiveFilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Chip
      selected
      onClose={onRemove}
      onPress={onRemove}
      style={{ margin: 3 }}
      compact
    >
      {label}
    </Chip>
  );
}

function LaborItem({
  item,
  onMapPress,
}: {
  item: LaborCapturada;
  onMapPress: () => void;
}) {
  const theme = useTheme();
  const isPending = item.sync_status === 'PENDING';

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.cardHeader}>
        <Text variant="titleSmall" style={{ flex: 1 }}>
          {item.labor_nombre ?? item.labor_id}
        </Text>
        <Chip
          compact
          style={{ backgroundColor: isPending ? COLORS.pendingChip : COLORS.syncedChip }}
          textStyle={{ color: 'white', fontSize: 10 }}
        >
          {isPending ? 'Pendiente' : 'Sync'}
        </Chip>
      </View>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        Lote: {item.lote_nombre ?? item.lote_id}
      </Text>
      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
        {item.colaborador_nombre
          ? `Colaborador: ${item.colaborador_nombre}`
          : item.cuadrilla_nombre
          ? `Cuadrilla: ${item.cuadrilla_nombre}`
          : 'Sin asignación'}
      </Text>
      <View style={styles.cardFooter}>
        <Text variant="bodyMedium" style={{ fontWeight: '600', flex: 1 }}>
          {formatNumber(item.cantidad)} {item.labor_unidad ?? ''}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {formatDate(item.capturado_en)}
        </Text>
        {item.latitud ? (
          <IconButton
            icon="map-marker"
            size={18}
            iconColor={item.accuracy_flag === 'LOW' ? COLORS.lowAccuracy : COLORS.highAccuracy}
            onPress={onMapPress}
            accessibilityLabel="Ver en mapa"
          />
        ) : null}
      </View>
    </Surface>
  );
}

export function ReportScreen() {
  const theme = useTheme();
  const [labores, setLabores] = useState<LaborCapturada[]>([]);
  const [filter, setFilter] = useState<LaborFilter>({});
  const [filtersVisible, setFiltersVisible] = useState(false);

  const [lotes, setLotes] = useState<Lote[]>([]);
  const [laborCatalog, setLaborCatalog] = useState<Labor[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [cuadrillas, setCuadrillas] = useState<Cuadrilla[]>([]);

  const loadData = useCallback(async (f: LaborFilter) => {
    const [data, ls, labs, cols, cuas] = await Promise.all([
      getLaboresWithFilter(f),
      getLotes(),
      getLabores(),
      getColaboradores(),
      getCuadrillas(),
    ]);
    setLabores(data);
    setLotes(ls);
    setLaborCatalog(labs);
    setColaboradores(cols);
    setCuadrillas(cuas);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(filter);
    }, [loadData, filter])
  );

  const openMap = (item: LaborCapturada) => {
    if (!item.latitud || !item.longitud) return;
    Linking.openURL(`geo:${item.latitud},${item.longitud}?q=${item.latitud},${item.longitud}`);
  };

  const totalCantidad = labores.reduce((s, l) => s + l.cantidad, 0);
  const activeFilters = Object.values(filter).filter(Boolean).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <Surface style={styles.header} elevation={2}>
        <View style={styles.headerRow}>
          <Text variant="titleMedium">
            {labores.length} registros · {formatNumber(totalCantidad)} total
          </Text>
          <IconButton
            icon={activeFilters > 0 ? 'filter' : 'filter-variant'}
            iconColor={activeFilters > 0 ? theme.colors.primary : undefined}
            onPress={() => setFiltersVisible(true)}
            accessibilityLabel="Abrir filtros"
          />
        </View>

        {activeFilters > 0 && (
          <View style={styles.activeFilters}>
            {filter.lote_id && (
              <ActiveFilterChip
                label={lotes.find((l) => l.id === filter.lote_id)?.nombre ?? filter.lote_id}
                onRemove={() => setFilter((f) => ({ ...f, lote_id: undefined }))}
              />
            )}
            {filter.labor_id && (
              <ActiveFilterChip
                label={laborCatalog.find((l) => l.id === filter.labor_id)?.nombre ?? filter.labor_id}
                onRemove={() => setFilter((f) => ({ ...f, labor_id: undefined }))}
              />
            )}
            {filter.colaborador_id && (
              <ActiveFilterChip
                label={colaboradores.find((c) => c.id === filter.colaborador_id)?.nombre ?? filter.colaborador_id}
                onRemove={() => setFilter((f) => ({ ...f, colaborador_id: undefined }))}
              />
            )}
            {filter.cuadrilla_id && (
              <ActiveFilterChip
                label={cuadrillas.find((c) => c.id === filter.cuadrilla_id)?.nombre ?? filter.cuadrilla_id}
                onRemove={() => setFilter((f) => ({ ...f, cuadrilla_id: undefined }))}
              />
            )}
            {filter.fecha_desde && (
              <ActiveFilterChip
                label={`Desde: ${filter.fecha_desde}`}
                onRemove={() => setFilter((f) => ({ ...f, fecha_desde: undefined }))}
              />
            )}
            {filter.fecha_hasta && (
              <ActiveFilterChip
                label={`Hasta: ${filter.fecha_hasta}`}
                onRemove={() => setFilter((f) => ({ ...f, fecha_hasta: undefined }))}
              />
            )}
          </View>
        )}
      </Surface>

      <FlatList
        data={labores}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LaborItem item={item} onMapPress={() => openMap(item)} />
        )}
        contentContainerStyle={
          labores.length === 0 ? { flex: 1 } : { padding: 8, paddingBottom: 24 }
        }
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-search-outline"
            title="Sin registros"
            description="No se encontraron labores con los filtros actuales."
          />
        }
      />

      <FilterBar
        visible={filtersVisible}
        onDismiss={() => setFiltersVisible(false)}
        filter={filter}
        onFilterChange={(f) => { setFilter(f); setFiltersVisible(false); }}
        lotes={lotes}
        labores={laborCatalog}
        colaboradores={colaboradores}
        cuadrillas={cuadrillas}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: 8, paddingHorizontal: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activeFilters: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 4 },
  card: { margin: 6, padding: 12, borderRadius: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
});
