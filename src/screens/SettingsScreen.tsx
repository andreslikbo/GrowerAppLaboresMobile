import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import {
  Button,
  Divider,
  List,
  Surface,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';
import { clearAllData } from '../db/repositories/laborRepo';
import { ConfirmDialog } from '../components/ConfirmDialog';

const GPS_PRECISION_KEY = 'gps_precision';

export function SettingsScreen() {
  const theme = useTheme();
  const { nombre, username, logout } = useAuthStore();
  const { showSnackbar } = useUIStore();

  const [gpsPrecision, setGpsPrecision] = useState('10');
  const [clearDialog, setClearDialog] = useState(false);
  const [clearConfirm2, setClearConfirm2] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(GPS_PRECISION_KEY).then((v) => {
      if (v) setGpsPrecision(v);
    });
  }, []);

  const saveGpsPrecision = async () => {
    const n = parseInt(gpsPrecision, 10);
    if (isNaN(n) || n < 1) {
      showSnackbar('Ingrese un valor válido (mínimo 1 metro)', 'error');
      return;
    }
    await AsyncStorage.setItem(GPS_PRECISION_KEY, String(n));
    showSnackbar('Umbral GPS guardado', 'success');
  };

  const handleClearData = async () => {
    await clearAllData();
    setClearConfirm2(false);
    showSnackbar('Datos locales eliminados', 'info');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Surface style={styles.section} elevation={1}>
          <List.Item
            title={nombre}
            description={`Usuario: ${username}`}
            left={(p) => (
              <List.Icon {...p} icon="account-circle" color={theme.colors.primary} />
            )}
          />
          <Divider />
          <Button
            mode="outlined"
            icon="logout"
            onPress={logout}
            style={styles.button}
            accessibilityLabel="Cerrar sesión"
          >
            Cerrar sesión
          </Button>
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleSmall" style={styles.sectionTitle}>GPS</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
            Umbral de precisión mínima (metros). El GPS intentará obtener una lectura igual o mejor antes del timeout de 15s.
          </Text>
          <TextInput
            label="Umbral de precisión (m)"
            value={gpsPrecision}
            onChangeText={setGpsPrecision}
            keyboardType="numeric"
            mode="outlined"
            dense
            style={{ marginBottom: 8 }}
          />
          <Button mode="contained-tonal" onPress={saveGpsPrecision}>
            Guardar umbral
          </Button>
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleSmall" style={styles.sectionTitle}>Datos locales</Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
            Elimina todos los registros de labores y catálogos del dispositivo. Esta acción no puede deshacerse.
          </Text>
          <Button
            mode="outlined"
            icon="delete-sweep"
            buttonColor={theme.colors.errorContainer}
            textColor={theme.colors.error}
            onPress={() => setClearDialog(true)}
          >
            Borrar datos locales
          </Button>
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <List.Item
            title="Versión de la app"
            description={Constants.expoConfig?.version ?? '1.0.0'}
            left={(p) => <List.Icon {...p} icon="information-outline" color={theme.colors.primary} />}
          />
          <List.Item
            title="Desarrollado por"
            description="Ikbo S.A.S"
            left={(p) => <List.Icon {...p} icon="domain" color={theme.colors.primary} />}
          />
        </Surface>
      </ScrollView>

      <ConfirmDialog
        visible={clearDialog}
        title="¿Borrar datos locales?"
        message="Se eliminarán todos los registros de labores capturadas y los catálogos descargados. Esta acción no puede deshacerse."
        confirmLabel="Sí, borrar"
        onConfirm={() => { setClearDialog(false); setClearConfirm2(true); }}
        onCancel={() => setClearDialog(false)}
        destructive
      />
      <ConfirmDialog
        visible={clearConfirm2}
        title="¿Está completamente seguro?"
        message="Todos los datos pendientes de sincronización se perderán permanentemente."
        confirmLabel="Borrar todo"
        onConfirm={handleClearData}
        onCancel={() => setClearConfirm2(false)}
        destructive
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12 },
  section: { borderRadius: 12, overflow: 'hidden', padding: 4 },
  sectionTitle: { fontWeight: '600', paddingHorizontal: 12, paddingTop: 8 },
  button: { margin: 8 },
});
