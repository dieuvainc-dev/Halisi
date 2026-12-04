import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components';
import { useAppTheme } from '../themeProvider';
import type { HistoryEntry } from '../services/localStore';

export default function DashboardScreen({
  name,
  history,
  onNewRequest,
}: {
  name: string;
  history: HistoryEntry[];
  onNewRequest: () => void;
}) {
  const { palette, isDark } = useAppTheme();
  const styles = createStyles(palette);
  const entrance = useRef(new Animated.Value(0)).current;
  const latest = history[0];
  const risk = latest?.result.final_risk_level || latest?.result.riskLevel;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 450, useNativeDriver: true }).start();
  }, [entrance]);

  return (
    <View style={styles.screen}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.topRow}>
        <Text style={styles.greeting}>{name ? `Bonjour, ${name}` : 'Bonjour'}</Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name ? name.trim().charAt(0).toUpperCase() : 'H'}</Text>
        </View>
      </View>
      <Animated.View
        style={[
          styles.hero,
          {
            opacity: entrance,
            transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          },
        ]}
      >
        <View style={styles.heroOrb} />
        <Text style={styles.heroTitle}>Votre projet mérite d’avancer.</Text>
        <Text style={styles.heroCopy}>Préparons ensemble votre prochaine démarche.</Text>
        <Button label="Nouvelle démarche" onPress={onNewRequest} />
      </Animated.View>
      <View style={styles.activity}>
        <Text style={styles.sectionTitle}>Dernière démarche</Text>
        {latest ? (
          <View style={styles.latestCard}>
            <View style={styles.latestTop}>
              <View style={styles.latestIcon}><Text style={styles.latestGlyph}>↗</Text></View>
              <View style={styles.latestTitleGroup}>
                <Text style={styles.latestDate}>
                  {new Date(latest.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </Text>
                <Text style={styles.amountValue}>{formatAmount(latest.loanAmount)} USD</Text>
              </View>
              {risk ? <Text style={styles.riskTag}>{translateRisk(risk)}</Text> : null}
            </View>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Votre première démarche apparaîtra ici.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export function translateRisk(value: string) {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'low' || normalized === 'low risk') return 'Faible';
  if (normalized === 'medium' || normalized === 'medium risk') return 'Modéré';
  if (normalized === 'high' || normalized === 'high risk') return 'Élevé';
  return 'Évalué';
}

export function formatAmount(value: number) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value);
}

function createStyles(palette: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    screen: { flex: 1, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 12, backgroundColor: palette.background },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: -22, marginTop: -18, marginBottom: 0, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 16, backgroundColor: palette.primaryDark },
    greeting: { color: '#FFFFFF', fontSize: 25, fontWeight: '800' },
    avatar: { width: 43, height: 43, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)' },
    avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
    hero: { height: '50%', marginHorizontal: -22, justifyContent: 'center', alignItems: 'stretch', overflow: 'hidden', padding: 26, backgroundColor: palette.primaryDark },
    heroOrb: { position: 'absolute', top: -45, right: -25, width: 170, height: 170, borderRadius: 85, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(72,148,118,0.18)' },
    heroTitle: { color: '#FFFFFF', fontSize: 36, lineHeight: 42, fontWeight: '800', textAlign: 'left' },
    heroCopy: { marginTop: 9, marginBottom: 14, color: '#D5E6DF', fontSize: 15, lineHeight: 21, textAlign: 'left' },
    activity: { marginTop: 19 },
    sectionTitle: { marginBottom: 9, color: palette.text, fontSize: 17, fontWeight: '800' },
    latestCard: { paddingVertical: 11, borderBottomWidth: 1, borderColor: palette.border, backgroundColor: 'transparent' },
    latestTop: { flexDirection: 'row', alignItems: 'center' },
    latestIcon: { width: 28, height: 34, alignItems: 'center', justifyContent: 'center' },
    latestGlyph: { color: palette.primary, fontSize: 19, fontWeight: '800' },
    latestTitleGroup: { flex: 1, marginLeft: 10 },
    latestDate: { color: palette.textSecondary, fontSize: 12 },
    amountValue: { marginTop: 4, color: palette.text, fontSize: 16, fontWeight: '800' },
    riskTag: { overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10, color: palette.primary, backgroundColor: palette.primaryLight, fontSize: 12, fontWeight: '700' },
    emptyCard: { paddingVertical: 14 },
    emptyText: { color: palette.textSecondary, fontSize: 14 },
  });
}
