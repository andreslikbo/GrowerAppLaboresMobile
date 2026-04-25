import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, Divider, Modal, Portal, Text, TextInput, useTheme } from 'react-native-paper';
import type { LaborFilter } from '../db/repositories/laborRepo';
import type { Lote, Labor, Colaborador, Cuadrilla } from '../db/repositories/catalogRepo';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  filter: LaborFilter;
  onFilterChange: (filter: LaborFilter) => void;
  lotes: Lote[];
  labores: Labor[];
  colaboradores: Colaborador[];
  cuadrillas: Cuadrilla[];
}

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Chip selected={selected} onPress={onPress} style={styles.chip} compact>
      {label}
    </Chip>
  );
}

export function FilterBar({
  visible,
  onDismiss,
  filter,
  onFilterChange,
  lotes,
  labores,
  colaboradores,
  cuadrillas,
}: Props) {
  const theme = useTheme();

  const toggle = <K extends keyof LaborFilter>(key: K, value: LaborFilter[K]) =>
    onFilterChange({ ...filter, [key]: filter[key] === value ? undefined : value });

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text variant="titleMedium" style={styles.title}>Filtros</Text>

          <Text variant="labelMedium" style={styles.label}>Lote</Text>
          <View style={styles.chipRow}>
            {lotes.map((l) => (
              <FilterChip
                key={l.id}
                label={l.nombre}
                selected={filter.lote_id === l.id}
                onPress={() => toggle('lote_id', l.id)}
              />
            ))}
          </View>

          <Divider style={styles.divider} />
          <Text variant="labelMedium" style={styles.label}>Labor</Text>
          <View style={styles.chipRow}>
            {labores.map((l) => (
              <FilterChip
                key={l.id}
                label={l.nombre}
                selected={filter.labor_id === l.id}
                onPress={() => toggle('labor_id', l.id)}
              />
            ))}
          </View>

          <Divider style={styles.divider} />
          <Text variant="labelMedium" style={styles.label}>Colaborador</Text>
          <View style={styles.chipRow}>
            {colaboradores.map((c) => (
              <FilterChip
                key={c.id}
                label={c.nombre}
                selected={filter.colaborador_id === c.id}
                onPress={() => toggle('colaborador_id', c.id)}
              />
            ))}
          </View>

          <Divider style={styles.divider} />
          <Text variant="labelMedium" style={styles.label}>Cuadrilla</Text>
          <View style={styles.chipRow}>
            {cuadrillas.map((c) => (
              <FilterChip
                key={c.id}
                label={c.nombre}
                selected={filter.cuadrilla_id === c.id}
                onPress={() => toggle('cuadrilla_id', c.id)}
              />
            ))}
          </View>

          <Divider style={styles.divider} />
          <Text variant="labelMedium" style={styles.label}>Rango de fechas</Text>
          <View style={styles.dateRow}>
            <TextInput
              label="Desde (YYYY-MM-DD)"
              value={filter.fecha_desde ?? ''}
              onChangeText={(v) => onFilterChange({ ...filter, fecha_desde: v || undefined })}
              mode="outlined"
              dense
              style={{ flex: 1 }}
            />
            <TextInput
              label="Hasta (YYYY-MM-DD)"
              value={filter.fecha_hasta ?? ''}
              onChangeText={(v) => onFilterChange({ ...filter, fecha_hasta: v || undefined })}
              mode="outlined"
              dense
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: { margin: 16, padding: 16, borderRadius: 12, maxHeight: '85%' },
  title: { fontWeight: '600', marginBottom: 12 },
  label: { marginBottom: 4 },
  chip: { margin: 3 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 4 },
  divider: { marginVertical: 10 },
  dateRow: { flexDirection: 'row', gap: 8 },
});
