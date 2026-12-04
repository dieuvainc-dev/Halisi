import { useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button, Message } from '../components';
import { useAppTheme } from '../themeProvider';
import { assessCredit } from '../services/risk';
import type { RiskResult } from '../types';

// Chaque libellé français conserve la valeur anglaise attendue par le contrat API Halisi.
const questions: Array<{ id: string; label: string; options: Array<{ fr: string; en: string }> }> = [
  { id: 'q001', label: 'Quelle durée envisagez-vous pour le prêt ?', options: [{ fr: 'Moins de 12 mois', en: 'less than 12 months' }, { fr: 'De 12 à 24 mois', en: '12-24 months' }, { fr: 'Plus de 24 mois', en: 'Over 24 months' }] },
  { id: 'q002', label: 'Quel est votre statut de logement ?', options: [{ fr: 'Je suis propriétaire', en: 'Owner' }, { fr: 'Je suis locataire', en: 'Tenant' }] },
  { id: 'q003', label: 'Comment avez-vous remboursé vos prêts précédents ?', options: [{ fr: 'Toujours à temps', en: 'Always repaid on time' }, { fr: 'Quelques retards occasionnels', en: 'Occasional late repayments' }, { fr: 'J’ai déjà eu un défaut de paiement', en: 'Previous default' }] },
  { id: 'q004', label: 'Avez-vous des dettes en cours ?', options: [{ fr: 'Aucune dette', en: 'No existing debt' }, { fr: 'Oui, un endettement modéré', en: 'Moderate existing debt' }, { fr: 'Oui, un endettement important', en: 'High existing debt' }] },
  { id: 'q005', label: 'Vos revenus sont-ils réguliers ?', options: [{ fr: 'Oui, stables toute l’année', en: 'Stable throughout the year' }, { fr: 'Saisonniers, mais prévisibles', en: 'Seasonal but predictable' }, { fr: 'Plutôt irréguliers', en: 'Irregular or unpredictable' }] },
  { id: 'q006', label: 'Avez-vous une réserve pour les imprévus ?', options: [{ fr: 'Plus de six mois de dépenses', en: 'More than 6 months of expenses' }, { fr: 'Entre un et six mois', en: '1-6 months of expenses' }, { fr: 'Pas de réserve importante', en: 'No meaningful reserve' }] },
  { id: 'q007', label: 'Combien de sources de revenus avez-vous ?', options: [{ fr: 'Plusieurs sources indépendantes', en: 'Multiple independent income sources' }, { fr: 'Deux sources de revenus', en: 'Two income sources' }, { fr: 'Une seule source', en: 'Single income source' }] },
  { id: 'q008', label: 'Comment évolue le chiffre d’affaires de votre activité ?', options: [{ fr: 'Il est en hausse', en: 'Increasing' }, { fr: 'Il est stable', en: 'Stable' }, { fr: 'Il est en baisse', en: 'Declining' }] },
  { id: 'q009', label: 'Comment se porte votre trésorerie d’exploitation ?', options: [{ fr: 'Toujours positive', en: 'Consistently positive' }, { fr: 'Variable, mais généralement positive', en: 'Variable but generally positive' }, { fr: 'Souvent négative', en: 'Frequently negative' }] },
  { id: 'q010', label: 'Votre activité dépend-elle de quelques clients ?', options: [{ fr: 'Non, ma clientèle est diversifiée', en: 'Diversified customer base' }, { fr: 'Elle est modérément concentrée', en: 'Moderately concentrated' }, { fr: 'Oui, je dépends d’un ou de quelques clients', en: 'Highly dependent on one or few customers' }] },
];

export default function QuestionsScreen({
  loanAmount,
  annualIncome,
  answers,
  onAnswer,
  onResult,
}: {
  loanAmount: string;
  annualIncome: string;
  answers: Record<string, string>;
  onAnswer: (id: string, value: string) => void;
  onResult: (value: RiskResult) => void;
}) {
  const { palette: colors, sharedStyles: s, isDark } = useAppTheme();
  const styles = createStyles(colors);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fade = useRef(new Animated.Value(1)).current;
  const horizontalOffset = useRef(new Animated.Value(0)).current;
  const transitionInProgress = useRef(false);
  const question = questions[current];
  const selectedAnswer = answers[question.id];

  const moveTo = (next: number) => {
    if (transitionInProgress.current || next < 0 || next >= questions.length) return;
    setError('');
    transitionInProgress.current = true;
    const direction = next > current ? 1 : -1;

    Animated.parallel([
      Animated.timing(fade, {
        toValue: 0,
        duration: 130,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(horizontalOffset, {
        toValue: -direction * 24,
        duration: 130,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished) {
        transitionInProgress.current = false;
        return;
      }

      setCurrent(next);
      fade.setValue(0);
      horizontalOffset.setValue(direction * 24);
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 230,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(horizontalOffset, {
          toValue: 0,
          stiffness: 220,
          damping: 22,
          mass: 0.8,
          useNativeDriver: true,
        }),
      ]).start(() => {
        transitionInProgress.current = false;
      });
    });
  };

  const submit = async () => {
    if (Object.keys(answers).length !== 10) {
      setError('Il manque une réponse. Revenez aux questions précédentes pour les compléter.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const result = await assessCredit(
        Number(loanAmount.replace(',', '.')),
        Number(annualIncome.replace(',', '.')),
        answers,
      );
      onResult(result);
    } catch (caught) {
      const e = caught as Error & { status?: number };
      setError(e.status === 400
        ? 'Certaines réponses ne sont pas reconnues. Vérifiez vos choix.'
        : e.message === 'La clé API Halisi est absente du fichier .env.'
          ? e.message
          : 'Le service ne peut pas répondre pour le moment. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={s.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.page}>
        <View style={styles.topBar}>
          {current > 0 ? (
            <Pressable
              accessibilityLabel="Question précédente"
              accessibilityRole="button"
              onPress={() => moveTo(current - 1)}
              style={styles.backButton}
            >
              <Text style={styles.backArrow}>‹</Text>
            </Pressable>
          ) : <View style={styles.backButton} />}
          <View style={styles.header}>
            <Text style={styles.questionCount}>{String(current + 1).padStart(2, '0')} / 10</Text>
            <View style={styles.miniTrack}><View style={[styles.miniFill, { width: `${((current + 1) / 10) * 100}%` }]} /></View>
          </View>
          <View style={styles.backButton} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Animated.View style={[styles.questionBody, { opacity: fade, transform: [{ translateX: horizontalOffset }] }]}>
            <Message text={question.label} />
            <View style={styles.options}>
              {question.options.map((option, index) => {
                const selected = selectedAnswer === option.en;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    key={option.en}
                    onPress={() => {
                      onAnswer(question.id, option.en);
                      setError('');
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.optionSelected,
                      pressed && styles.optionPressed,
                    ]}
                  >
                    <View style={[styles.optionNumber, selected && styles.optionNumberSelected]}>
                      <Text style={[styles.optionNumberText, selected && styles.optionNumberTextSelected]}>{String.fromCharCode(65 + index)}</Text>
                    </View>
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.fr}</Text>
                    <View style={[styles.radio, selected && styles.radioSelected]}>
                      {selected && <View style={styles.radioCenter} />}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>

          {error !== '' && <Text style={s.error}>{error}</Text>}
          <View style={styles.actions}>
            {current < questions.length - 1 ? (
              <Button label="Continuer" onPress={() => selectedAnswer && moveTo(current + 1)} disabled={!selectedAnswer || loading} />
            ) : (
              <Button label={loading ? 'Évaluation en cours…' : 'Terminer'} onPress={submit} disabled={loading || !selectedAnswer} />
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    page: { flex: 1 },
    topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 12, paddingBottom: 8 },
    backButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
    backArrow: { color: colors.primary, fontSize: 38, lineHeight: 42, fontWeight: '400' },
    header: { flex: 1, marginHorizontal: 10 },
    scroll: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 4, paddingBottom: 16 },
    questionBody: { flexGrow: 1, justifyContent: 'center' },
    questionCount: { color: colors.primary, fontSize: 13, fontWeight: '800', textAlign: 'center' },
    miniTrack: { height: 4, marginTop: 8, borderRadius: 3, backgroundColor: colors.primaryLight, overflow: 'hidden' },
    miniFill: { height: 5, borderRadius: 3, backgroundColor: colors.primary },
    options: { gap: 9 },
    option: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingHorizontal: 8, borderLeftWidth: 3, borderLeftColor: 'transparent', borderBottomWidth: 1, borderColor: colors.border, backgroundColor: 'transparent' },
    optionSelected: { borderLeftColor: colors.primary, backgroundColor: colors.primaryLight },
    optionPressed: { opacity: 0.82 },
    optionNumber: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
    optionNumberSelected: { backgroundColor: colors.primary },
    optionNumberText: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
    optionNumberTextSelected: { color: colors.background },
    optionText: { flex: 1, marginHorizontal: 11, color: colors.text, fontSize: 15, lineHeight: 21 },
    optionTextSelected: { color: colors.text, fontWeight: '700' },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
    radioSelected: { borderColor: colors.primary, borderWidth: 2 },
    radioCenter: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
    actions: { paddingTop: 14 },
  });
}
