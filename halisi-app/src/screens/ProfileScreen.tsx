import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components';
import type { ThemeMode } from '../themeProvider';
import { useAppTheme } from '../themeProvider';

export default function ProfileScreen({
  name,
  storageError,
  onSaveName,
  onThemeChange,
  onClearData,
}: {
  name: string;
  storageError: string;
  onSaveName: (name: string) => Promise<boolean>;
  onThemeChange: (mode: ThemeMode) => void;
  onClearData: () => Promise<void>;
}) {
  const { palette, mode, isDark } = useAppTheme();
  const styles = createStyles(palette);
  const [draftName, setDraftName] = useState(name);
  const [saving, setSaving] = useState(false);
  const [nameError, setNameError] = useState('');
  const [themeOptionsWidth, setThemeOptionsWidth] = useState(0);
  const selectedThemePosition = useRef(new Animated.Value(0)).current;
  const themeOptions: Array<[ThemeMode, string]> = [
    ['system', 'Automatique'],
    ['light', 'Clair'],
    ['dark', 'Sombre'],
  ];
  const selectedThemeIndex = Math.max(0, themeOptions.findIndex(([value]) => value === mode));
  const themeOptionWidth = Math.max(0, (themeOptionsWidth - 8) / themeOptions.length);
  const hasUnsavedName = draftName.trim() !== name;

  useEffect(() => {
    Animated.spring(selectedThemePosition, {
      toValue: selectedThemeIndex,
      stiffness: 220,
      damping: 24,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [selectedThemeIndex, selectedThemePosition]);

  const save = async () => {
    const normalizedName = draftName.trim();
    if (!normalizedName) {
      setNameError('Saisissez votre nom pour enregistrer le profil.');
      return;
    }

    setNameError('');
    setSaving(true);
    try {
      await onSaveName(normalizedName);
    } finally {
      setSaving(false);
    }
  };

  const confirmClear = () => {
    Alert.alert(
      'Effacer les données locales ?',
      'Votre nom, vos évaluations et votre référence biométrique enregistrés sur cet appareil seront supprimés. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Tout effacer', style: 'destructive', onPress: () => { void onClearData(); } },
      ],
    );
  };

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Mon profil</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Votre nom</Text>
          <TextInput
            value={draftName}
            onChangeText={(value) => {
              setDraftName(value);
              setNameError('');
            }}
            placeholder="Prénom"
            placeholderTextColor={palette.textSecondary}
            maxLength={50}
            returnKeyType="done"
            editable={!saving}
            style={styles.input}
          />
          {hasUnsavedName ? (
            <Button label={saving ? 'Enregistrement…' : 'Enregistrer mon profil'} onPress={save} disabled={saving} />
          ) : name ? (
            <View style={styles.successNotice} accessibilityLiveRegion="polite">
              <Text style={styles.successMark}>✓</Text>
              <View style={styles.successCopy}>
                <Text style={styles.successTitle}>Nom bien enregistré</Text>
                <Text style={styles.successName}>{name}</Text>
              </View>
            </View>
          ) : null}
          {nameError !== '' && <Text style={styles.error}>{nameError}</Text>}
          {storageError !== '' && <Text style={styles.error}>{storageError}</Text>}
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Apparence</Text>
          <View
            onLayout={(event) => setThemeOptionsWidth(event.nativeEvent.layout.width)}
            style={styles.themeOptions}
          >
            {themeOptionWidth > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.themeIndicator,
                  {
                    width: themeOptionWidth,
                    transform: [{ translateX: selectedThemePosition.interpolate({
                      inputRange: [0, 1, 2],
                      outputRange: [0, themeOptionWidth, themeOptionWidth * 2],
                    }) }],
                  },
                ]}
              />
            )}
            {themeOptions.map(([value, label]) => {
              const selected = mode === value;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={value}
                  onPress={() => onThemeChange(value)}
                  style={styles.themeOptionButton}
                >
                  <Text style={[styles.themeOption, selected && styles.themeOptionSelected]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Données du profil</Text>
          <Text onPress={confirmClear} style={styles.deleteAction}>Effacer mon profil et mes données</Text>
        </View>
      </ScrollView>
    </>
  );
}

function createStyles(palette: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 28, backgroundColor: palette.background },
    title: { marginBottom: 18, color: palette.text, fontSize: 28, fontWeight: '800' },
    card: { marginBottom: 4, paddingVertical: 16, borderBottomWidth: 1, borderColor: palette.border },
    label: { marginBottom: 8, color: palette.text, fontSize: 14, fontWeight: '700' },
    input: { minHeight: 50, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: palette.border, color: palette.text, backgroundColor: palette.input, fontSize: 16 },
    successNotice: { flexDirection: 'row', alignItems: 'center', marginTop: 12, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 9, backgroundColor: palette.primaryLight },
    successMark: { width: 25, height: 25, borderRadius: 13, overflow: 'hidden', backgroundColor: palette.success, color: '#FFFFFF', textAlign: 'center', textAlignVertical: 'center', fontSize: 16, fontWeight: '800' },
    successCopy: { flex: 1, marginLeft: 10 },
    successTitle: { color: palette.success, fontSize: 14, fontWeight: '800' },
    successName: { marginTop: 2, color: palette.text, fontSize: 15, fontWeight: '600' },
    cardTitle: { color: palette.text, fontSize: 16, fontWeight: '700' },
    themeOptions: { position: 'relative', flexDirection: 'row', marginTop: 13, padding: 4, borderRadius: 12, backgroundColor: palette.surfaceMuted },
    themeIndicator: { position: 'absolute', top: 4, bottom: 4, left: 4, borderRadius: 9, backgroundColor: palette.primary },
    themeOptionButton: { zIndex: 1, flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
    themeOption: { color: palette.textSecondary, fontSize: 13, fontWeight: '600' },
    themeOptionSelected: { color: palette.background, fontWeight: '800' },
    deleteAction: { marginTop: 14, color: palette.error, fontSize: 14, fontWeight: '700' },
    error: { marginTop: 8, color: palette.error, fontSize: 13 },
  });
}
