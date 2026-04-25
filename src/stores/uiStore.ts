import { create } from 'zustand';

type SnackbarVariant = 'success' | 'warning' | 'error' | 'info';

interface UIState {
  snackbarVisible: boolean;
  snackbarMessage: string;
  snackbarVariant: SnackbarVariant;
  showSnackbar: (message: string, variant?: SnackbarVariant) => void;
  hideSnackbar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  snackbarVisible: false,
  snackbarMessage: '',
  snackbarVariant: 'success',

  showSnackbar: (message, variant = 'success') =>
    set({ snackbarVisible: true, snackbarMessage: message, snackbarVariant: variant }),

  hideSnackbar: () => set({ snackbarVisible: false }),
}));
