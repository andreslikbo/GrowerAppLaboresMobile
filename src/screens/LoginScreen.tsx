import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { validateUser } from '../db/repositories/userRepo';
import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';

export function LoginScreen() {
  const theme = useTheme();
  const { login } = useAuthStore();
  const { showSnackbar } = useUIStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      showSnackbar('Ingrese usuario y contraseña', 'error');
      return;
    }
    setLoading(true);
    try {
      const user = await validateUser(username.trim(), password.trim());
      if (user) {
        await login(user.id, user.username, user.nombre);
      } else {
        showSnackbar('Usuario o contraseña incorrectos', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <View style={styles.logoArea}>
          <View style={[styles.logoPlaceholder, { backgroundColor: theme.colors.primaryContainer }]}>
            <Text variant="headlineLarge" style={{ color: theme.colors.primary, fontWeight: '700' }}>
              🌴
            </Text>
          </View>
          <Text variant="headlineSmall" style={[styles.appName, { color: theme.colors.primary }]}>
            GrowerApp Labores
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            Registro de labores en campo
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            label="Usuario"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            mode="outlined"
            left={<TextInput.Icon icon="account" />}
            style={styles.input}
            accessibilityLabel="Campo de usuario"
          />
          <TextInput
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            mode="outlined"
            left={<TextInput.Icon icon="lock" />}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword((v) => !v)}
              />
            }
            style={styles.input}
            accessibilityLabel="Campo de contraseña"
          />
          <Button
            mode="contained"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={{ paddingVertical: 6 }}
            accessibilityLabel="Botón ingresar"
          >
            Ingresar
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, justifyContent: 'center', padding: 24 },
  logoArea: { alignItems: 'center', marginBottom: 40, gap: 8 },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: { fontWeight: '700' },
  form: { gap: 12 },
  input: {},
  button: { marginTop: 8 },
});
