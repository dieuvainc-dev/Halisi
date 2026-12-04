import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button, getRiskCategory, RiskCategoryChart } from '../components';
import { useAppTheme } from '../themeProvider';
import type { RiskResult } from '../types';

function getRiskSummary(result: RiskResult | null) {
  const category = getRiskCategory(result?.final_risk_level || result?.riskLevel);
  if (category === 'low') {
    return {
      label: 'Risque faible',
      explanation: 'Le service classe votre dossier dans la catégorie de risque faible.',
    };
  }
  if (category === 'medium') {
    return {
      label: 'Risque modéré',
      explanation: 'Le service classe votre dossier dans la catégorie de risque modéré.',
    };
  }
  if (category === 'high') {
    return {
      label: 'Risque élevé',
      explanation: 'Le service classe votre dossier dans la catégorie de risque élevé.',
    };
  }
  return {
    label: result ? 'Niveau non précisé' : 'Résultat indisponible',
    explanation: result
      ? 'Le service a répondu sans préciser de niveau de risque.'
      : 'Aucun résultat d’évaluation n’a été reçu.',
  };
}

function frenchServiceText(value: string | undefined) {
  if (!value) return '';
  const normalized = value.trim().toLowerCase();
  if (normalized === 'risk level determined by knowledge-based scoring.') {
    return 'Le niveau de risque est déterminé par l’évaluation du service.';
  }
  if (normalized === 'prototype assessment only; not a loan approval or rejection.') {
    return 'Cette évaluation indique un niveau de risque ; elle ne constitue ni une acceptation ni un refus de prêt.';
  }
  return value;
}

export default function ResultScreen({
  result,
  onRestart,
  storageError,
}: {
  result: RiskResult | null;
  onRestart: () => void;
  storageError?: string;
}) {
  const { palette: colors, sharedStyles: shared, isDark } = useAppTheme();
  const styles = createStyles(colors);
  const riskSummary = getRiskSummary(result);
  const riskCategory = getRiskCategory(result?.final_risk_level || result?.riskLevel);
  const reason = frenchServiceText(result?.decision_reason);
  const advisory = frenchServiceText(result?.advisory);

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={shared.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.page}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.pageTitle}>Résultat de votre demande</Text>
          <View style={styles.resultCard}>
            <Text style={styles.resultOverline}>NIVEAU DE RISQUE</Text>
            <Text style={styles.resultTitle}>{riskSummary.label}</Text>
            <Text style={styles.resultExplanation}>{riskSummary.explanation}</Text>
            {result?.final_interest_rate ? (
              <View style={styles.rateBlock}>
                <Text style={styles.rateLabel}>Taux indicatif</Text>
                <Text style={styles.rateText}>{result.final_interest_rate}</Text>
              </View>
            ) : null}
          </View>
          {result && riskCategory !== 'unknown' ? (
            <View style={styles.chartSection}>
              <RiskCategoryChart
                value={result.final_risk_level || result.riskLevel}
                caption="Catégorie de risque communiquée par Halisi"
              />
              <Text style={styles.chartExplanation}>
                Repère visuel des catégories reçues, sans score chiffré ni probabilité.
              </Text>
            </View>
          ) : null}
          {result ? (
            <View style={styles.section}>
              <Text style={styles.detailTitle}>Comment lire ce résultat</Text>
              <Text style={styles.detailBody}>
                Le niveau affiché correspond à la catégorie de risque communiquée par Halisi.
                Le taux, s’il est indiqué, est une estimation. Ce résultat n’est pas une décision de prêt.
              </Text>
            </View>
          ) : null}
          {reason ? (
            <View style={styles.section}>
              <Text style={styles.detailTitle}>Détail de l’évaluation</Text>
              <Text style={styles.detailBody}>{reason}</Text>
            </View>
          ) : null}
          {advisory ? (
            <View style={styles.section}>
              <Text style={styles.detailTitle}>Conseil pour la suite</Text>
              <Text style={styles.detailBody}>{advisory}</Text>
            </View>
          ) : null}
          {result && !reason && !advisory ? (
            <Text style={styles.detailBody}>Aucun motif ni conseil complémentaire n’a été transmis.</Text>
          ) : null}
          {storageError ? <Text style={shared.error}>{storageError}</Text> : null}
          <Button label="Retour à l’accueil" onPress={onRestart} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    page: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 20 },
    pageTitle: { marginBottom: 20, color: colors.text, fontSize: 31, lineHeight: 38, fontWeight: '800' },
    resultCard: { width: '100%', marginBottom: 26, paddingHorizontal: 23, paddingVertical: 25, borderRadius: 16, backgroundColor: colors.primaryDark },
    resultOverline: { color: '#B9D9CA', fontSize: 13, letterSpacing: 0.7, fontWeight: '700' },
    resultTitle: { marginTop: 9, color: '#FFFFFF', fontSize: 34, lineHeight: 40, fontWeight: '800' },
    resultExplanation: { marginTop: 10, color: '#E1EFE8', fontSize: 17, lineHeight: 25 },
    rateBlock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.25)' },
    rateLabel: { color: '#E1EFE8', fontSize: 16, fontWeight: '600' },
    rateText: { color: '#FFFFFF', fontSize: 27, fontWeight: '800' },
    chartSection: { marginBottom: 22 },
    chartExplanation: { marginTop: -4, color: colors.textSecondary, fontSize: 14, lineHeight: 20 },
    section: { marginBottom: 22 },
    detailTitle: { marginBottom: 7, color: colors.text, fontSize: 19, lineHeight: 25, fontWeight: '700' },
    detailBody: { color: colors.textSecondary, fontSize: 17, lineHeight: 25 },
  });
}
