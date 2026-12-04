import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components';
import { useAppTheme } from '../themeProvider';

const stages = ['Visage', 'Projet', 'Questions', 'Résultat'];

export default function JourneyScreen({
  name,
  hasEnrollment,
  onBack,
  onStart,
}: {
  name: string;
  hasEnrollment: boolean;
  onBack: () => void;
  onStart: () => void;
}) {
  const { palette, isDark } = useAppTheme();
  const styles = createStyles(palette);
  const [consent, setConsent] = useState(false);

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={styles.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
          <Text style={styles.back}>‹  Mon espace</Text>
        </Pressable>
        <Text style={styles.title}>{name ? `À vous, ${name}` : 'Votre démarche'}</Text>
        <View style={styles.stages}>
          {stages.map((stage, index) => (
            <View key={stage} style={styles.stage}>
              <View style={[styles.number, index === 0 && styles.numberActive]}>
                <Text style={[styles.numberText, index === 0 && styles.numberTextActive]}>{index + 1}</Text>
              </View>
              <Text style={styles.stageTitle}>{stage}</Text>
            </View>
          ))}
        </View>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          onPress={() => setConsent((value) => !value)}
          style={styles.consentRow}
        >
          <View style={[styles.checkbox, consent && styles.checkboxSelected]}>
            {consent && <Text style={styles.checkboxCheck}>✓</Text>}
          </View>
          <Text style={styles.consentText}>J’accepte l’utilisation de mon visage pour la vérification.</Text>
        </Pressable>
        <Button label={hasEnrollment ? 'Continuer' : 'Commencer'} onPress={onStart} disabled={!consent} />
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(palette: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: palette.background },
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 22 },
    back: { color: palette.primary, fontSize: 18, fontWeight: '700' },
    backButton: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 22 },
    title: { marginBottom: 24, color: palette.text, fontSize: 31, lineHeight: 38, fontWeight: '800' },
    stages: { paddingVertical: 4 },
    stage: { flexDirection: 'row', alignItems: 'center', minHeight: 54, borderBottomWidth: 1, borderBottomColor: palette.border },
    number: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surfaceMuted },
    numberActive: { backgroundColor: palette.primary },
    numberText: { color: palette.textSecondary, fontSize: 13, fontWeight: '800' },
    numberTextActive: { color: palette.background },
    stageTitle: { marginLeft: 12, color: palette.text, fontSize: 15, fontWeight: '700' },
    consentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 25, marginBottom: 5 },
    checkbox: { width: 22, height: 22, marginRight: 10, borderRadius: 7, borderWidth: 1, borderColor: palette.border, alignItems: 'center', justifyContent: 'center', backgroundColor: palette.surface },
    checkboxSelected: { borderColor: palette.primary, backgroundColor: palette.primary },
    checkboxCheck: { color: palette.background, fontSize: 14, fontWeight: '900' },
    consentText: { flex: 1, color: palette.textSecondary, fontSize: 13, lineHeight: 19 },
  });
}
