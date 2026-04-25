import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Chip,
  Divider,
  FAB,
  HelperText,
  List,
  Menu,
  Modal,
  Portal,
  SegmentedButtons,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { v4 as uuidv4 } from 'uuid';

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
import { insertLabor } from '../db/repositories/laborRepo';
import { getHighAccuracyFix, requestLocationPermission } from '../services/location';
import { useAuthStore } from '../stores/authStore';
import { useSessionStore } from '../stores/sessionStore';
import { useUIStore } from '../stores/uiStore';
import { isPositiveNumber, parseQuantity } from '../utils/validators';
import { ConfirmDialog } from '../components/ConfirmDialog';
import AsyncStorage from '@react-native-async-storage/async-storage';

type AssignmentMode = 'individual' | 'cuadrilla';

function SelectField<T extends { id: string; nombre: string }>({
  label,
  value,
  items,
  onSelect,
  error,
}: {
  label: string;
  value: T | null;
  items: T[];
  onSelect: (item: T) => void;
  error?: string;
}) {
  const [menuVisible, setMenuVisible] = useState(false);
  const [search, setSearch] = useState('');
  const theme = useTheme();

  const filtered = items.filter((i) =>
    i.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Menu
        visible={menuVisible}
        onDismiss={() => { setMenuVisible(false); setSearch(''); }}
        anchor={
          <TextInput
            label={label}
            value={value?.nombre ?? ''}
            mode="outlined"
            editable={false}
            onPressIn={() => setMenuVisible(true)}
            right={<TextInput.Icon icon="chevron-down" onPress={() => setMenuVisible(true)} />}
            error={!!error}
          />
        }
        style={{ maxHeight: 320 }}
      >
        <TextInput
          placeholder="Buscar..."
          value={search}
          onChangeText={setSearch}
          style={{ margin: 8, backgroundColor: theme.colors.surface }}
          dense
        />
        <Divider />
        {filtered.map((item) => (
          <Menu.Item
            key={item.id}
            title={item.nombre}
            onPress={() => {
              onSelect(item);
              setMenuVisible(false);
              setSearch('');
            }}
          />
        ))}
        {filtered.length === 0 && (
          <Menu.Item title="Sin resultados" disabled />
        )}
      </Menu>
      {error ? <HelperText type="error">{error}</HelperText> : null}
    </>
  );
}

export function CaptureScreen() {
  const theme = useTheme();
  const userId = useAuthStore((s) => s.userId!);
  const { showSnackbar } = useUIStore();
  const { refresh } = useSessionStore();

  const [lotes, setLotes] = useState<Lote[]>([]);
  const [labores, setLabores] = useState<Labor[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [cuadrillas, setCuadrillas] = useState<Cuadrilla[]>([]);

  const [selectedLote, setSelectedLote] = useState<Lote | null>(null);
  const [selectedLabor, setSelectedLabor] = useState<Labor | null>(null);
  const [selectedColaborador, setSelectedColaborador] = useState<Colaborador | null>(null);
  const [selectedCuadrilla, setSelectedCuadrilla] = useState<Cuadrilla | null>(null);
  const [mode, setMode] = useState<AssignmentMode>('individual');
  const [cantidad, setCantidad] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [saving, setSaving] = useState(false);
  const [gettingGPS, setGettingGPS] = useState(false);
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  const loadCatalogs = useCallback(async () => {
    const [ls, labs, cols, cuas] = await Promise.all([
      getLotes(),
      getLabores(),
      getColaboradores(),
      getCuadrillas(),
    ]);
    setLotes(ls);
    setLabores(labs);
    setColaboradores(cols);
    setCuadrillas(cuas);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCatalogs();
    }, [loadCatalogs])
  );

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!selectedLote) newErrors.lote = 'Seleccione un lote';
    if (!selectedLabor) newErrors.labor = 'Seleccione una labor';
    if (mode === 'individual' && !selectedColaborador) newErrors.asignacion = 'Seleccione un colaborador';
    if (mode === 'cuadrilla' && !selectedCuadrilla) newErrors.asignacion = 'Seleccione una cuadrilla';
    if (!isPositiveNumber(cantidad)) newErrors.cantidad = 'Ingrese una cantidad válida mayor a 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setSelectedLote(null);
    setSelectedLabor(null);
    setSelectedColaborador(null);
    setSelectedCuadrilla(null);
    setCantidad('');
    setErrors({});
  };

  const handleSave = async () => {
    if (!validate()) return;

    const granted = await requestLocationPermission();
    if (!granted) {
      setShowPermissionDialog(true);
      return;
    }

    setSaving(true);
    setGettingGPS(true);

    try {
      const gpsPrecision = parseInt(
        (await AsyncStorage.getItem('gps_precision')) ?? '10',
        10
      );

      const fix = await getHighAccuracyFix({
        timeoutMs: 15000,
        desiredAccuracy: gpsPrecision,
      });

      setGettingGPS(false);

      await insertLabor({
        id: uuidv4(),
        lote_id: selectedLote!.id,
        labor_id: selectedLabor!.id,
        colaborador_id: mode === 'individual' ? selectedColaborador!.id : null,
        cuadrilla_id: mode === 'cuadrilla' ? selectedCuadrilla!.id : null,
        cantidad: parseQuantity(cantidad),
        latitud: fix?.latitude ?? null,
        longitud: fix?.longitude ?? null,
        accuracy: fix?.accuracy ?? null,
        accuracy_flag: fix?.flag ?? null,
        usuario_id: userId,
      });

      await refresh();

      if (fix?.flag === 'LOW') {
        showSnackbar('Labor guardada con precisión GPS baja', 'warning');
      } else if (!fix) {
        showSnackbar('Labor guardada sin coordenadas GPS', 'warning');
      } else {
        showSnackbar('Labor guardada correctamente', 'success');
      }

      resetForm();
    } finally {
      setSaving(false);
      setGettingGPS(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text variant="titleMedium" style={styles.section}>Datos del lote</Text>

        <SelectField
          label="Lote *"
          value={selectedLote}
          items={lotes}
          onSelect={setSelectedLote}
          error={errors.lote}
        />

        <Text variant="titleMedium" style={styles.section}>Asignación</Text>
        <SegmentedButtons
          value={mode}
          onValueChange={(v) => {
            setMode(v as AssignmentMode);
            setSelectedColaborador(null);
            setSelectedCuadrilla(null);
            setErrors((e) => ({ ...e, asignacion: '' }));
          }}
          buttons={[
            { value: 'individual', label: 'Individual' },
            { value: 'cuadrilla', label: 'Cuadrilla' },
          ]}
          style={styles.segmented}
        />

        {mode === 'individual' ? (
          <SelectField
            label="Colaborador *"
            value={selectedColaborador}
            items={colaboradores}
            onSelect={setSelectedColaborador}
            error={errors.asignacion}
          />
        ) : (
          <SelectField
            label="Cuadrilla *"
            value={selectedCuadrilla}
            items={cuadrillas}
            onSelect={setSelectedCuadrilla}
            error={errors.asignacion}
          />
        )}

        <Text variant="titleMedium" style={styles.section}>Labor</Text>

        <SelectField
          label="Labor *"
          value={selectedLabor}
          items={labores}
          onSelect={setSelectedLabor}
          error={errors.labor}
        />

        <TextInput
          label="Cantidad *"
          value={cantidad}
          onChangeText={setCantidad}
          keyboardType="numeric"
          mode="outlined"
          right={selectedLabor ? <TextInput.Affix text={selectedLabor.unidad ?? ''} /> : undefined}
          error={!!errors.cantidad}
          style={styles.input}
        />
        {errors.cantidad ? <HelperText type="error">{errors.cantidad}</HelperText> : null}

        <View style={styles.spacer} />
      </ScrollView>

      <Portal>
        <Modal visible={gettingGPS} dismissable={false} contentContainerStyle={styles.gpsModal}>
          <ActivityIndicator size="large" animating />
          <Text variant="bodyMedium" style={styles.gpsText}>
            Obteniendo ubicación de alta precisión...
          </Text>
        </Modal>
      </Portal>

      <ConfirmDialog
        visible={showPermissionDialog}
        title="Permiso de ubicación requerido"
        message="Esta app necesita acceso a la ubicación para registrar las coordenadas de las labores. Por favor, habilite el permiso en los ajustes del dispositivo."
        confirmLabel="Abrir Ajustes"
        cancelLabel="Cancelar"
        onConfirm={() => { Linking.openSettings(); setShowPermissionDialog(false); }}
        onCancel={() => setShowPermissionDialog(false)}
      />

      <FAB
        icon="content-save"
        label="Guardar"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color={theme.colors.onPrimary}
        onPress={handleSave}
        disabled={saving}
        loading={saving && !gettingGPS}
        accessibilityLabel="Guardar labor"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 100 },
  section: { marginTop: 16, marginBottom: 8, fontWeight: '600' },
  segmented: { marginBottom: 12 },
  input: { marginTop: 8 },
  spacer: { height: 16 },
  fab: { position: 'absolute', right: 16, bottom: 16 },
  gpsModal: {
    backgroundColor: 'white',
    margin: 40,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    gap: 16,
  },
  gpsText: { textAlign: 'center' },
});
