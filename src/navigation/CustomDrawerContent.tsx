import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { Avatar, Divider, Text, useTheme } from 'react-native-paper';
import { useAuthStore } from '../stores/authStore';

export function CustomDrawerContent(props: any) {
  const theme = useTheme();
  const { nombre, username, logout } = useAuthStore();

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <View style={[styles.header, { backgroundColor: theme.colors.primaryContainer }]}>
        <Avatar.Text
          size={56}
          label={nombre ? nombre.slice(0, 2).toUpperCase() : 'U'}
          style={{ backgroundColor: theme.colors.primary }}
        />
        <Text variant="titleMedium" style={[styles.nombre, { color: theme.colors.onPrimaryContainer }]}>
          {nombre}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onPrimaryContainer, opacity: 0.8 }}>
          {username}
        </Text>
      </View>
      <Divider />
      <DrawerItemList {...props} />
      <View style={styles.footer}>
        <Divider />
        <DrawerItem
          label="Cerrar sesión"
          icon={({ color, size }) => (
            <Text style={{ color, fontSize: size }}>⎋</Text>
          )}
          onPress={logout}
        />
      </View>
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    paddingTop: 40,
    alignItems: 'center',
    gap: 8,
  },
  nombre: {
    marginTop: 4,
    fontWeight: '600',
  },
  footer: {
    marginTop: 'auto',
  },
});
