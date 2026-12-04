import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components';
import { useAppTheme } from '../themeProvider';

export default function FinanceScreen({
  loanAmount,
  annualIncome,
  onLoanAmount,
  onAnnualIncome,
  onContinue,
}: {
  loanAmount: string;
  annualIncome: string;
  onLoanAmount: (value: string) => void;
  onAnnualIncome: (value: string) => void;
  onContinue: () => void;
}) {
  const { palette: colors, sharedStyles: shared, isDark } = useAppTheme();
  const styles = createStyles(colors);
  const [error, setError] = useState('');

  const continueFlow = () => {
    const loan = Number(loanAmount.replace(',', '.'));
    const income = Number(annualIncome.replace(',', '.'));
    if (!Number.isFinite(loan) || loan <= 0 || !Number.isFinite(income) || income <= 0) {
      setError('Saisissez deux montants supérieurs à zéro.');
      return;
    }
    setError('');
    onContinue();
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={shared.safe}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.page}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={shared.title}>Votre projet</Text>
          <View style={styles.form}>
            <Text style={shared.fieldLabel}>Montant demandé</Text>
            <View style={styles.amountField}>
              <TextInput
                value={loanAmount}
                onChangeText={onLoanAmount}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                style={styles.amountInput}
              />
              <Text style={styles.currency}>USD</Text>
            </View>
            <View style={styles.divider} />
            <Text style={shared.fieldLabel}>Revenu annuel</Text>
            <View style={styles.amountField}>
              <TextInput
                value={annualIncome}
                onChangeText={onAnnualIncome}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                style={styles.amountInput}
              />
              <Text style={styles.currency}>USD</Text>
            </View>
          </View>
          {error !== '' && <Text style={shared.error}>{error}</Text>}
          <Button label="Continuer" onPress={continueFlow} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    page: { flex: 1 },
    scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 18 },
    form: { marginBottom: 12 },
    amountField: { flexDirection: 'row', alignItems: 'center', minHeight: 58, paddingHorizontal: 4, borderBottomWidth: 1, borderColor: colors.border, backgroundColor: 'transparent' },
    amountInput: { flex: 1, color: colors.text, fontSize: 26, fontWeight: '600' },
    currency: { color: colors.primary, fontSize: 14, fontWeight: '700' },
    divider: { height: 1, marginVertical: 18 },
  });
}
