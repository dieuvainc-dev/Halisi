import { StyleSheet } from 'react-native';

export type Palette = {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  input: string;
};

export const lightPalette: Palette = {
  primary: '#166B55',
  primaryDark: '#104C3D',
  primaryLight: '#E7F3EE',
  background: '#F7F8F6',
  surface: '#FFFFFF',
  surfaceMuted: '#F0F3F0',
  text: '#182522',
  textSecondary: '#687570',
  border: '#E2E8E4',
  success: '#24845B',
  warning: '#9A661C',
  error: '#C43D3D',
  input: '#FCFDFC',
};

export const darkPalette: Palette = {
  primary: '#70C5A5',
  primaryDark: '#0E332A',
  primaryLight: '#1C3A31',
  background: '#101815',
  surface: '#19231F',
  surfaceMuted: '#222E29',
  text: '#EFF5F1',
  textSecondary: '#A5B4AC',
  border: '#33443B',
  success: '#70C5A5',
  warning: '#E7B76B',
  error: '#FF8F85',
  input: '#202B26',
};

export function createSharedStyles(colors: Palette) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1, paddingHorizontal: 22, paddingVertical: 20 },
    title: { marginBottom: 18, color: colors.text, fontSize: 30, lineHeight: 36, fontWeight: '800' },
    card: { marginBottom: 16, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: 'transparent', paddingVertical: 14 },
    message: { marginBottom: 18, paddingVertical: 3 },
    messageText: { color: colors.text, fontSize: 17, lineHeight: 24, fontWeight: '700' },
    fieldLabel: { marginTop: 8, marginBottom: 7, color: colors.text, fontSize: 16, fontWeight: '700' },
    input: { minHeight: 54, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.input, paddingHorizontal: 14, marginBottom: 10, color: colors.text, fontSize: 18 },
    button: { width: '100%', minHeight: 47, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
    buttonPrimary: { backgroundColor: colors.primary },
    buttonSecondary: { borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.surface },
    buttonPressed: { opacity: 0.86 },
    buttonText: { fontSize: 17, fontWeight: '700' },
    buttonTextPrimary: { color: colors.background },
    buttonTextSecondary: { color: colors.primary },
    error: { marginVertical: 8, color: colors.error, fontSize: 15, lineHeight: 21 },
  });
}
