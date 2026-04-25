import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Divider,
  List,
  ProgressBar,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { syncService } from '../services/sync';
import { isOnline, useIsOnline } from '../services/connectivity';
import { useUIStore } from '../stores/uiStore';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { OfflineBanner } from '../components/OfflineBanner';
import { formatDate } from '../utils/format';

const LAST_UPDATE_KEY = 'last_catalog_update';

export function UpdateScreen() {
  const theme = useTheme();
  const { showSnackbar } = useUIStore();

  const [loading, setLoading] = useState(false);
  const [currentTable, setCurrentTable] = useState('');
  const [progress, setProgress] = useState(0);
  const [totalTables] = useState(4);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [noConnectionDialog, setNoConnectionDialog] = useState(false);
  const online = useIsOnline();

  useEffect(() => {
    AsyncStorage.getItem(LAST_UPDATE_KEY).then((v) => setLastUpdate(v));
  }, []);

  const handleUpdate = async () => {
    const online = await isOnline();
    if (!online) {
      setNoConnectionDialog(true);
      return;
    }

    setLoading(true);
    setProgress(0);
    setCurrentTable('');
    let done = 0;

    try {
      await syncService.pullCatalogs((table) => {
        setCurrentTable(table);
        done += 1;
        setProgress(done / totalTables);
      });

      const now = new Date().toISOString();
      await AsyncStorage.setItem(LAST_UPDATE_KEY, now);
      setLastUpdate(now);
      showSnackbar('Catálogos actualizados correctamente', 'success');
    } catch {
      showSnackbar('Error al descargar catálogos', 'error');
    } finally {
      setLoading(false);
      setCurrentTable('');
    }
  };

  const tableLabels: Record<string, string> = {
    cuadrillas: 'Cuadrillas',
    lotes: 'Lotes',
    labores: 'Labores',
    colaboradores: 'Colaboradores',
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <OfflineBanner visible={!online} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Catálogos del servidor
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
            Descarga los lotes, labores, cuadrillas y colaboradores asignados a este dispositivo.
            Requiere conexión a internet.
          </Text>

          {loading && (
            <View style={styles.progressArea}>
              <ProgressBar progress={progress} style={styles.progressBar} />
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {currentTable ? `Descargando: ${tableLabels[currentTable] ?? currentTable}` : 'Iniciando...'}
              </Text>
            </View>
          )}

          <Button
            mode="contained"
            icon="cloud-download"
            onPress={handleUpdate}
            loading={loading}
            disabled={loading}
            contentStyle={{ paddingVertical: 6 }}
            accessibilityLabel="Descargar catálogos"
          >
            Descargar catálogos
          </Button>
        </Surface>

        {lastUpdate && (
          <Surface style={[styles.card, { marginTop: 12 }]} elevation={1}>
            <List.Item
              title="Última actualización"
              description={formatDate(lastUpdate)}
              left={(p) => <List.Icon {...p} icon="clock-check-outline" color={theme.colors.primary} />}
            />
          </Surface>
        )}

        <Surface style={[styles.card, { marginTop: 12 }]} elevation={1}>
          <Text variant="titleSmall" style={{ marginBottom: 8 }}>Datos incluidos</Text>
          <Divider />
          {['Lotes de cultivo', 'Tipos de labores', 'Cuadrillas de trabajo', 'Colaboradores'].map((item) => (
            <List.Item
              key={item}
              title={item}
              left={(p) => <List.Icon {...p} icon="check-circle-outline" color={theme.colors.primary} />}
              style={{ paddingVertical: 2 }}
            />
          ))}
        </Surface>
      </ScrollView>

      <ConfirmDialog
        visible={noConnectionDialog}
        title="Sin conexión"
        message="No hay conexión a internet. Conéctese a una red e intente de nuevo."
        confirmLabel="Entendido"
        cancelLabel=""
        onConfirm={() => setNoConnectionDialog(false)}
        onCancel={() => setNoConnectionDialog(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16 },
  card: { padding: 16, borderRadius: 12 },
  cardTitle: { fontWeight: '600', marginBottom: 8 },
  progressArea: { marginBottom: 16 },
  progressBar: { height: 6, borderRadius: 3 },
});
