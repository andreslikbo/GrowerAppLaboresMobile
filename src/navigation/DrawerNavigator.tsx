import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'react-native-paper';

import { DashboardScreen } from '../screens/DashboardScreen';
import { CaptureScreen } from '../screens/CaptureScreen';
import { CorteScreen } from '../screens/CorteScreen';
import { ReportScreen } from '../screens/ReportScreen';
import { UpdateScreen } from '../screens/UpdateScreen';
import { SyncScreen } from '../screens/SyncScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { CustomDrawerContent } from './CustomDrawerContent';

export type DrawerParamList = {
  Dashboard: undefined;
  Capturar: undefined;
  Corte: undefined;
  Reporte: undefined;
  Actualizacion: undefined;
  Sincronizacion: undefined;
  Opciones: undefined;
};

const Drawer = createDrawerNavigator<DrawerParamList>();

interface DrawerIconProps {
  name: string;
  color: string;
  size: number;
}

function DrawerIcon({ name, color, size }: DrawerIconProps) {
  return <MaterialCommunityIcons name={name} color={color} size={size} />;
}

export function DrawerNavigator() {
  const theme = useTheme();

  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: theme.colors.primary,
        drawerInactiveTintColor: theme.colors.onSurfaceVariant,
        headerStyle: { backgroundColor: theme.colors.primary },
        headerTintColor: theme.colors.onPrimary,
      }}
    >
      <Drawer.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="view-dashboard" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Capturar"
        component={CaptureScreen}
        options={{
          title: 'Capturar Labores',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="plus-circle" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Corte"
        component={CorteScreen}
        options={{
          title: 'Capturar Corte',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="scissors-cutting" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Reporte"
        component={ReportScreen}
        options={{
          title: 'Reporte de Labores',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="clipboard-list" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Actualizacion"
        component={UpdateScreen}
        options={{
          title: 'Actualización',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="cloud-download" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Sincronizacion"
        component={SyncScreen}
        options={{
          title: 'Sincronización',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="sync" color={color} size={size} />
          ),
        }}
      />
      <Drawer.Screen
        name="Opciones"
        component={SettingsScreen}
        options={{
          title: 'Opciones',
          drawerIcon: ({ color, size }) => (
            <DrawerIcon name="cog" color={color} size={size} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}
