import React, { useCallback, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { syncService } from '../services/sync';
import { isOnline, useIsOnline } from '../services/connectivity';
import { getPendingCount } from '../db/repositories/laborRepo';
import { useSessionStore } from '../stores/sessionStore';
import { useUIStore } from '../stores/uiStore';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { OfflineBanner } from '../components/OfflineBanner';
import { formatDate } from '../utils/format';

const LAST_SYNC_KEY = 'last_sync';

export function SyncScreen() {
  const theme = useTheme();
  const { showSnackbar } = useUIStore();
  const { refresh } = useSessionStore();

  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [progressDone, setProgressDone] = useState(0);
  const [progressTotal, setProgressTotal] = useState(0);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [noConnectionDialog, setNoConnectionDialog] = useState(false);
  const online = useIsOnline();

  const loadState = useCallback(async () => {
    const [count, ls] = await Promise.all([
      getPendingCount(),
      AsyncStorage.getItem(LAST_SYNC_KEY),
    ]);
    setPendingCount(count);
    setLastSync(ls);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadState();
    }, [loadState])
  );

  const handleSync = async () => {
    const online = await isOnline();
    if (!online) {
      setNoConnectionDialog(true);
      return;
    }

    setSyncing(true);
    setProgressDone(0);
    setProgressTotal(pendingCount);

    try {
      const result = await syncService.pushCapturas((done, total) => {
        setProgressDone(done);
        setProgressTotal(total);
      });

      const now = new Date().toISOString();
      await AsyncStorage.setItem(LAST_SYNC_KEY, now);
      setLastSync(now);
      await refresh();
      await loadState();
      showSnackbar(`${result.synced} labores sincronizadas`, 'success');
    } catch {
      showSnackbar('Error al sincronizar', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const progressValue = progressTotal > 0 ? progressDone / progressTotal : 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }} edges={['bottom']}>
      <OfflineBanner visible={!online} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Surface style={styles.card} elevation={2}>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Estado de sincronización
          </Text>

          <View style={styles.countRow}>
            <Text variant="displaySmall" style={{ color: pendingCount > 0 ? theme.colors.secondary : theme.colors.primary }}>
              {pendingCount}
            </Text>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant, marginLeft: 8, alignSelf: 'flex-end', marginBottom: 4 }}>
              labores pendientes de sincronizar
            </Text>
          </View>

          {syncing && (
            <View style={styles.progressArea}>
              <ProgressBar progress={progressValue} style={styles.progressBar} />
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {progressDone} / {progressTotal} enviadas
              </Text>
            </View>
          )}

          <Button
            mode="contained"
            icon="sync"
            onPress={handleSync}
            loading={syncing}
            disabled={syncing || pendingCount === 0}
            contentStyle={{ paddingVertical: 6 }}
            accessibilityLabel="Sincronizar ahora"
          >
            Sincronizar ahora
          </Button>

          {pendingCount === 0 && !syncing && (
            <Text variant="bodySmall" style={[styles.upToDate, { color: theme.colors.primary }]}>
              ✓ Todo sincronizado
            </Text>
          )}
        </Surface>

        {lastSync && (
          <Surface style={[styles.card, { marginTop: 12 }]} elevation={1}>
            <List.Item
              title="Última sincronización exitosa"
              description={formatDate(lastSync)}
              left={(p) => <List.Icon {...p} icon="cloud-check-outline" color={theme.colors.primary} />}
            />
          </Surface>
        )}

        <Surface style={[styles.card, { marginTop: 12 }]} elevation={1}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Las labores capturadas se almacenan localmente y se envían al servidor cuando hay conexión disponible.
          </Text>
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
  cardTitle: { fontWeight: '600', marginBottom: 12 },
  countRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 16 },
  progressArea: { marginBottom: 16 },
  progressBar: { height: 6, borderRadius: 3 },
  upToDate: { textAlign: 'center', marginTop: 8 },
});
