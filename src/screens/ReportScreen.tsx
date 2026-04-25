import React, { useCallback, useState } from 'react';
import { FlatList, Linking, StyleSheet, View } from 'react-native';
import {
  Chip,
  Divider,
  IconButton,
  List,
  Menu,
  Modal,
  Portal,
  Surface,
  Text,
  TextInput,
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
import { formatNumber, formatDate, formatShortDate } from '../utils/format';
import { COLORS } from '../theme/theme';

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Chip
      selected={selected}
      onPress={onPress}
      style={{ margin: 4 }}
      compact
    >
      {label}
    </Chip>
  );
}

function LaborItem({
  item,
  onPress,
}: {
  item: LaborCapturada;
  onPress: () => void;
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
          style={{
            backgroundColor: isPending ? COLORS.pendingChip : COLORS.syncedChip,
          }}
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
        <Text variant="bodyMedium" style={{ fontWeight: '600' }}>
          {formatNumber(item.cantidad)} {item.labor_unidad ?? ''}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {formatDate(item.capturado_en)}
        </Text>
        {item.latitud && (
          <IconButton
            icon="map-marker"
            size={18}
            iconColor={
              item.accuracy_flag === 'LOW'
                ? COLORS.lowAccuracy
                : COLORS.highAccuracy
            }
            onPress={onPress}
            accessibilityLabel="Ver en mapa"
          />
        )}
      </View>
    </Surface>
  );
}

export function ReportScreen() {
  const theme = useTheme();
  const [labores, setLabores] = useState<LaborCapturada[]>([]);
  const [filter, setFilter] = useState<LaborFilter>({});

  const [lotes, setLotes] = useState<Lote[]>([]);
  const [laborCatalog, setLaborCatalog] = useState<Labor[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [cuadrillas, setCuadrillas] = useState<Cuadrilla[]>([]);

  const [filtersVisible, setFiltersVisible] = useState(false);

  const loadData = useCallback(async () => {
    const [data, ls, labs, cols, cuas] = await Promise.all([
      getLaboresWithFilter(filter),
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
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const totalCantidad = labores.reduce((s, l) => s + l.cantidad, 0);

  const openMap = (item: LaborCapturada) => {
    if (!item.latitud || !item.longitud) return;
    Linking.openURL(
      `geo:${item.latitud},${item.longitud}?q=${item.latitud},${item.longitud}`
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <Surface style={styles.header} elevation={2}>
        <View style={styles.headerRow}>
          <Text variant="titleMedium">
            {labores.length} registros — Total: {formatNumber(totalCantidad)}
          </Text>
          <IconButton
            icon="filter-variant"
            onPress={() => setFiltersVisible(true)}
            accessibilityLabel="Filtros"
          />
        </View>

        <View style={styles.activeFilters}>
          {filter.lote_id && (
            <FilterChip
              label={lotes.find((l) => l.id === filter.lote_id)?.nombre ?? filter.lote_id}
              selected
              onPress={() => setFilter((f) => ({ ...f, lote_id: undefined }))}
            />
          )}
          {filter.labor_id && (
            <FilterChip
              label={laborCatalog.find((l) => l.id === filter.labor_id)?.nombre ?? filter.labor_id}
              selected
              onPress={() => setFilter((f) => ({ ...f, labor_id: undefined }))}
            />
          )}
          {filter.colaborador_id && (
            <FilterChip
              label={colaboradores.find((c) => c.id === filter.colaborador_id)?.nombre ?? filter.colaborador_id}
              selected
              onPress={() => setFilter((f) => ({ ...f, colaborador_id: undefined }))}
            />
          )}
          {filter.cuadrilla_id && (
            <FilterChip
              label={cuadrillas.find((c) => c.id === filter.cuadrilla_id)?.nombre ?? filter.cuadrilla_id}
              selected
              onPress={() => setFilter((f) => ({ ...f, cuadrilla_id: undefined }))}
            />
          )}
          {filter.fecha_desde && (
            <FilterChip
              label={`Desde: ${filter.fecha_desde}`}
              selected
              onPress={() => setFilter((f) => ({ ...f, fecha_desde: undefined }))}
            />
          )}
          {filter.fecha_hasta && (
            <FilterChip
              label={`Hasta: ${filter.fecha_hasta}`}
              selected
              onPress={() => setFilter((f) => ({ ...f, fecha_hasta: undefined }))}
            />
          )}
        </View>
      </Surface>

      <FlatList
        data={labores}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LaborItem item={item} onPress={() => openMap(item)} />
        )}
        contentContainerStyle={labores.length === 0 ? { flex: 1 } : { padding: 8, paddingBottom: 24 }}
        ListEmptyComponent={
          <EmptyState
            icon="clipboard-search-outline"
            title="Sin registros"
            description="No se encontraron labores con los filtros actuales."
          />
        }
      />

      <Portal>
        <Modal
          visible={filtersVisible}
          onDismiss={() => setFiltersVisible(false)}
          contentContainerStyle={[styles.filterModal, { backgroundColor: theme.colors.surface }]}
        >
          <Text variant="titleMedium" style={{ marginBottom: 12 }}>Filtros</Text>

          <Text variant="labelMedium">Lote</Text>
          <View style={styles.chipRow}>
            {lotes.map((l) => (
              <FilterChip
                key={l.id}
                label={l.nombre}
                selected={filter.lote_id === l.id}
                onPress={() =>
                  setFilter((f) => ({
                    ...f,
                    lote_id: f.lote_id === l.id ? undefined : l.id,
                  }))
                }
              />
            ))}
          </View>

          <Divider style={{ marginVertical: 8 }} />
          <Text variant="labelMedium">Labor</Text>
          <View style={styles.chipRow}>
            {laborCatalog.map((l) => (
              <FilterChip
                key={l.id}
                label={l.nombre}
                selected={filter.labor_id === l.id}
                onPress={() =>
                  setFilter((f) => ({
                    ...f,
                    labor_id: f.labor_id === l.id ? undefined : l.id,
                  }))
                }
              />
            ))}
          </View>

          <Divider style={{ marginVertical: 8 }} />
          <Text variant="labelMedium">Colaborador</Text>
          <View style={styles.chipRow}>
            {colaboradores.map((c) => (
              <FilterChip
                key={c.id}
                label={c.nombre}
                selected={filter.colaborador_id === c.id}
                onPress={() =>
                  setFilter((f) => ({
                    ...f,
                    colaborador_id: f.colaborador_id === c.id ? undefined : c.id,
                  }))
                }
              />
            ))}
          </View>

          <Divider style={{ marginVertical: 8 }} />
          <Text variant="labelMedium">Cuadrilla</Text>
          <View style={styles.chipRow}>
            {cuadrillas.map((c) => (
              <FilterChip
                key={c.id}
                label={c.nombre}
                selected={filter.cuadrilla_id === c.id}
                onPress={() =>
                  setFilter((f) => ({
                    ...f,
                    cuadrilla_id: f.cuadrilla_id === c.id ? undefined : c.id,
                  }))
                }
              />
            ))}
          </View>

          <Divider style={{ marginVertical: 8 }} />
          <Text variant="labelMedium">Rango de fechas</Text>
          <View style={styles.dateRow}>
            <TextInput
              label="Desde (YYYY-MM-DD)"
              value={filter.fecha_desde ?? ''}
              onChangeText={(v) => setFilter((f) => ({ ...f, fecha_desde: v || undefined }))}
              mode="outlined"
              dense
              style={{ flex: 1 }}
            />
            <TextInput
              label="Hasta (YYYY-MM-DD)"
              value={filter.fecha_hasta ?? ''}
              onChangeText={(v) => setFilter((f) => ({ ...f, fecha_hasta: v || undefined }))}
              mode="outlined"
              dense
              style={{ flex: 1 }}
            />
          </View>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { padding: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activeFilters: { flexDirection: 'row', flexWrap: 'wrap' },
  card: { margin: 6, padding: 12, borderRadius: 8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  filterModal: { margin: 16, padding: 16, borderRadius: 12, maxHeight: '85%' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },
  dateRow: { flexDirection: 'row', gap: 8 },
});
