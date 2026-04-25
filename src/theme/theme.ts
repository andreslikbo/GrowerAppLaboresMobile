import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

const palmaGreen = '#2E7D32';
const palmaGreenDark = '#1B5E20';
const amberWarning = '#F57F17';

export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palmaGreen,
    primaryContainer: '#C8E6C9',
    secondary: amberWarning,
    secondaryContainer: '#FFF8E1',
    surface: '#FAFAFA',
    background: '#F5F5F5',
    error: '#B00020',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
  },
};

export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#81C784',
    primaryContainer: palmaGreenDark,
    secondary: '#FFD54F',
    secondaryContainer: '#E65100',
  },
};

export const COLORS = {
  palmaGreen,
  palmaGreenDark,
  amberWarning,
  pendingChip: '#FF8F00',
  syncedChip: palmaGreen,
  highAccuracy: palmaGreen,
  lowAccuracy: amberWarning,
};
