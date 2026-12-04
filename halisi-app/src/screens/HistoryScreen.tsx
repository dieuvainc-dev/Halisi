import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Button, getRiskCategory, RiskCategoryChart } from '../components';
import { useAppTheme } from '../themeProvider';
import type { HistoryEntry } from '../services/localStore';
import { formatAmount, translateRisk } from './DashboardScreen';

export default function HistoryScreen({
  history,
  onNewRequest,
}: {
  history: HistoryEntry[];
  onNewRequest: () => void;
}) {
  const { palette, isDark } = useAppTheme();
  const styles = createStyles(palette);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Votre historique</Text>
        {history.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyGlyph}>◷</Text>
            <Text style={styles.emptyTitle}>Aucune démarche</Text>
            <Button label="Préparer une démarche" onPress={onNewRequest} />
          </View>
        ) : (
          <>
            {history.map((entry) => {
              const level = entry.result.final_risk_level || entry.result.riskLevel;
              return (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryTop}>
                    <View style={styles.entryIcon}><Text style={styles.entryGlyph}>↗</Text></View>
                    <View style={styles.entryHeading}>
                      <Text style={styles.entryTitle}>Évaluation de financement</Text>
                      <Text style={styles.entryDate}>{new Date(entry.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                    </View>
                    <Text style={styles.riskTag}>{level ? translateRisk(level) : 'Reçue'}</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.values}>
                    <View><Text style={styles.valueLabel}>Montant demandé</Text><Text style={styles.valueText}>{formatAmount(entry.loanAmount)} USD</Text></View>
                    <View style={styles.valueRight}><Text style={styles.valueLabel}>Revenu annuel</Text><Text style={styles.valueText}>{formatAmount(entry.annualIncome)} USD</Text></View>
                  </View>
                  {getRiskCategory(level) !== 'unknown' ? (
                    <View style={styles.chart}>
                      <RiskCategoryChart value={level} caption="Catégorie de risque" compact />
                    </View>
                  ) : null}
                  {entry.result.final_interest_rate && (
                    <Text style={styles.rate}>Taux indicatif communiqué : {entry.result.final_interest_rate}</Text>
                  )}
                </View>
              );
            })}
            <Button label="Nouvelle démarche" onPress={onNewRequest} />
          </>
        )}
      </ScrollView>
    </>
  );
}

function createStyles(palette: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 26, backgroundColor: palette.background },
    title: { marginBottom: 18, color: palette.text, fontSize: 30, fontWeight: '800' },
    entryCard: { paddingVertical: 16, borderBottomWidth: 1, borderColor: palette.border },
    entryTop: { flexDirection: 'row', alignItems: 'center' },
    entryIcon: { width: 28, height: 34, alignItems: 'center', justifyContent: 'center' },
    entryGlyph: { color: palette.primary, fontSize: 18, fontWeight: '800' },
    entryHeading: { flex: 1, marginLeft: 8 },
    entryTitle: { color: palette.text, fontSize: 15, fontWeight: '700' },
    entryDate: { marginTop: 3, color: palette.textSecondary, fontSize: 13 },
    riskTag: { paddingHorizontal: 8, paddingVertical: 5, overflow: 'hidden', borderRadius: 9, color: palette.primary, backgroundColor: palette.primaryLight, fontSize: 13, fontWeight: '700' },
    divider: { height: 1, marginVertical: 12, backgroundColor: palette.border },
    values: { flexDirection: 'row', justifyContent: 'space-between' },
    valueRight: { alignItems: 'flex-end' },
    valueLabel: { color: palette.textSecondary, fontSize: 13 },
    valueText: { marginTop: 4, color: palette.text, fontSize: 15, fontWeight: '800' },
    chart: { marginTop: 14 },
    rate: { marginTop: 12, color: palette.primary, fontSize: 14, fontWeight: '700' },
    emptyCard: { alignItems: 'center', marginTop: 8, paddingVertical: 22 },
    emptyGlyph: { color: palette.primary, fontSize: 30 },
    emptyTitle: { marginTop: 10, color: palette.text, fontSize: 17, fontWeight: '800' },
  });
}
