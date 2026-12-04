import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { ThemeMode } from '../themeProvider';
import type { Enrollment, RiskResult } from '../types';

// Les préférences et l'historique sont locaux; la référence biométrique utilise SecureStore.
const PROFILE_KEY = 'halisi.profile.v1';
const HISTORY_KEY = 'halisi.history.v1';
const THEME_KEY = 'halisi.theme.v1';
const ENROLLMENT_KEY = 'halisi.biometric-reference.v1';
const CAMERA_PERMISSION_PROMPTED_KEY = 'halisi.camera-permission-prompted.v1';

export type LocalProfile = { displayName: string };
export type HistoryEntry = {
  id: string;
  createdAt: string;
  loanAmount: number;
  annualIncome: number;
  result: RiskResult;
};

export async function loadLocalProfile(): Promise<LocalProfile> {
  const stored = await AsyncStorage.getItem(PROFILE_KEY);
  if (!stored) return { displayName: '' };
  const profile = parseJson<unknown>(stored, 'profil');
  if (!isRecord(profile) || typeof profile.displayName !== 'string' || profile.displayName.length > 50) {
    throw new Error('Le profil enregistré est invalide.');
  }
  return { displayName: profile.displayName };
}

export async function saveLocalProfile(profile: LocalProfile) {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export async function loadAssessmentHistory(): Promise<HistoryEntry[]> {
  const stored = await AsyncStorage.getItem(HISTORY_KEY);
  if (!stored) return [];
  const history = parseJson<unknown>(stored, 'historique');
  if (!Array.isArray(history) || !history.every(isHistoryEntry)) {
    throw new Error('L’historique enregistré est invalide.');
  }
  return history;
}

export async function saveAssessmentHistory(history: HistoryEntry[]) {
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

export async function loadThemeMode(): Promise<ThemeMode> {
  const stored = await AsyncStorage.getItem(THEME_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
}

export async function saveThemeMode(mode: ThemeMode) {
  await AsyncStorage.setItem(THEME_KEY, mode);
}

export async function wasCameraPermissionPrompted() {
  return (await AsyncStorage.getItem(CAMERA_PERMISSION_PROMPTED_KEY)) === 'true';
}

export async function markCameraPermissionPrompted() {
  await AsyncStorage.setItem(CAMERA_PERMISSION_PROMPTED_KEY, 'true');
}

export async function loadBiometricEnrollment(): Promise<Enrollment | null> {
  const stored = await SecureStore.getItemAsync(ENROLLMENT_KEY);
  if (!stored) return null;
  const enrollment = parseJson<unknown>(stored, 'référence biométrique');
  if (
    !isRecord(enrollment) ||
    typeof enrollment.identifier !== 'string' ||
    enrollment.identifier.length === 0 ||
    typeof enrollment.signature !== 'string' ||
    enrollment.signature.length === 0
  ) {
    throw new Error('La référence biométrique enregistrée est invalide.');
  }
  return { identifier: enrollment.identifier, signature: enrollment.signature };
}

export async function saveBiometricEnrollment(enrollment: Enrollment) {
  // Keep the reusable biometric credential in OS-protected storage, not general app storage.
  await SecureStore.setItemAsync(ENROLLMENT_KEY, JSON.stringify(enrollment));
}

export async function clearLocalData() {
  await AsyncStorage.multiRemove([PROFILE_KEY, HISTORY_KEY]);
  await SecureStore.deleteItemAsync(ENROLLMENT_KEY);
}

function parseJson<T>(value: string, label: string): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error(`Impossible de lire le ${label} enregistré.`);
  }
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!isRecord(value) || !isRecord(value.result)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.createdAt === 'string' &&
    Number.isFinite(Date.parse(value.createdAt)) &&
    typeof value.loanAmount === 'number' &&
    Number.isFinite(value.loanAmount) &&
    typeof value.annualIncome === 'number' &&
    Number.isFinite(value.annualIncome) &&
    Object.values(value.result).every((field) => typeof field === 'string')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
