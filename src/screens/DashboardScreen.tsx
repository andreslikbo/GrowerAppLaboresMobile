import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { KpiCard } from '../components/KpiCard';
import { useAuthStore } from '../stores/authStore';
import { useSessionStore } from '../stores/sessionStore';
import { formatNumber, formatPercent } from '../utils/format';

export function DashboardScreen() {
  const theme = useTheme();
  const nombre = useAuthStore((s) => s.nombre);
  const { countHoy, totalCantidadHoy, totalRendimientoHoy, refresh } = useSessionStore();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const rendimiento = totalRendimientoHoy > 0
    ? formatPercent(totalCantidadHoy / totalRendimientoHoy)
    : '—';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text variant="titleLarge" style={[styles.greeting, { color: theme.colors.onSurface }]}>
          Bienvenido
        </Text>
        <View style={styles.grid}>
          <KpiCard
            title="Usuario"
            value={nombre}
            icon="account"
          />
          <KpiCard
            title="Labores hoy"
            value={String(countHoy)}
            subtitle="registros del día"
            icon="clipboard-check"
          />
          <KpiCard
            title="% Rendimiento"
            value={rendimiento}
            subtitle="cantidad vs esperado"
            icon="trending-up"
          />
          <KpiCard
            title="% Cumplimiento"
            value="—"
            subtitle="Disponible tras Actualización"
            icon="chart-bar"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 12 },
  greeting: { marginBottom: 8, marginLeft: 6 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
