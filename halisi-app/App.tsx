import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import WelcomeScreen from './src/screens/WelcomeScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import EnrollmentScreen from './src/screens/EnrollmentScreen';
import VerificationScreen from './src/screens/VerificationScreen';
import FinanceScreen from './src/screens/FinanceScreen';
import QuestionsScreen from './src/screens/QuestionsScreen';
import ResultScreen from './src/screens/ResultScreen';
import { MainShell } from './src/components/MainShell';
import {
  clearLocalData,
  loadAssessmentHistory,
  loadBiometricEnrollment,
  loadLocalProfile,
  loadThemeMode,
  saveAssessmentHistory,
  saveBiometricEnrollment,
  saveLocalProfile,
  saveThemeMode,
  type HistoryEntry,
} from './src/services/localStore';
import { isHalisiApiConfigured } from './src/services/http';
import { ThemeProvider, useAppTheme, type ThemeMode } from './src/themeProvider';
import type { Enrollment, RiskResult } from './src/types';
import type { MainTab } from './src/components';

type Page =
  | 'welcome'
  | 'main'
  | 'journey'
  | 'enrollment'
  | 'verification'
  | 'finance'
  | 'questions'
  | 'result';

export default function App() {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [page, setPage] = useState<Page>('welcome');
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [profileName, setProfileName] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [loanAmount, setLoanAmount] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [risk, setRisk] = useState<RiskResult | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  useEffect(() => {
    let active = true;
    const load = async () => {
      // Charge chaque stockage indépendamment pour qu'une erreur locale ne bloque pas l'ouverture.
      const results = await Promise.allSettled([
        loadLocalProfile(),
        loadAssessmentHistory(),
        loadBiometricEnrollment(),
        loadThemeMode(),
      ]);
      if (!active) return;
      const errors: string[] = [];
      if (results[0].status === 'fulfilled') setProfileName(results[0].value.displayName);
      else errors.push('profil');
      if (results[1].status === 'fulfilled') setHistory(results[1].value);
      else errors.push('historique');
      if (results[2].status === 'fulfilled') setEnrollment(results[2].value);
      else errors.push('référence biométrique');
      if (results[3].status === 'fulfilled') setThemeMode(results[3].value);
      else errors.push('préférence d’apparence');
      if (errors.length > 0) setStorageError(`Certaines données locales n’ont pas pu être lues (${errors.join(', ')}).`);
      setIsReady(true);
    };
    void load();
    return () => { active = false; };
  }, []);

  const changeTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    void saveThemeMode(mode).catch(() => {
      setStorageError('Votre préférence d’apparence n’a pas pu être enregistrée.');
    });
  };

  const switchTab = (tab: MainTab) => {
    setActiveTab(tab);
    setPage('main');
  };

  const beginJourney = () => {
    setLoanAmount('');
    setAnnualIncome('');
    setAnswers({});
    setRisk(null);
    // Une référence existante évite une nouvelle inscription, mais pas la vérification du visage.
    if (isHalisiApiConfigured() && enrollment) setPage('verification');
    else setPage('enrollment');
  };

  const handleEnrollment = (value: Enrollment) => {
    setEnrollment(value);
    if (!isHalisiApiConfigured()) {
      setPage('verification');
      return;
    }
    // Keep the signed reference in the device's encrypted storage for future visits.
    void saveBiometricEnrollment(value).then(
      () => setPage('verification'),
      () => {
        setStorageError('La référence biométrique n’a pas pu être enregistrée de manière sécurisée. Vous pourrez tout de même continuer.');
        setPage('verification');
      },
    );
  };

  const handleResult = (value: RiskResult) => {
    // L'historique ne conserve que les champs affichés et les 100 démarches les plus récentes.
    const storedResult = selectRiskFields(value);
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
      loanAmount: Number(loanAmount),
      annualIncome: Number(annualIncome),
      result: storedResult,
    };
    const nextHistory = [entry, ...history].slice(0, 100);
    setHistory(nextHistory);
    setRisk(storedResult);
    setPage('result');
    setStorageError('');
    void saveAssessmentHistory(nextHistory).catch(() => {
      setStorageError('Le résultat est affiché, mais il n’a pas pu être ajouté à votre historique local.');
    });
  };

  const handleSaveName = async (displayName: string): Promise<boolean> => {
    try {
      await saveLocalProfile({ displayName });
      setProfileName(displayName);
      setStorageError('');
      return true;
    } catch {
      setStorageError('Votre profil n’a pas pu être enregistré sur cet appareil.');
      return false;
    }
  };

  const handleClearData = async () => {
    try {
      await clearLocalData();
      await saveThemeMode('system');
      setProfileName('');
      setHistory([]);
      setEnrollment(null);
      setThemeMode('system');
      setStorageError('');
      setActiveTab('home');
      setPage('main');
    } catch {
      setStorageError('Les données n’ont pas pu être complètement supprimées. Réessayez.');
    }
  };

  return (
    <SafeAreaProvider>
      <ThemeProvider mode={themeMode} isDark={isDark} setMode={changeTheme}>
        {!isReady ? (
          <LoadingScreen />
        ) : page === 'welcome' ? (
          <WelcomeScreen onContinue={() => setPage('main')} />
        ) : page === 'main' ? (
          <MainShell active={activeTab} onTabChange={switchTab}>
            {activeTab === 'home' ? (
              <DashboardScreen name={profileName} history={history} onNewRequest={() => setPage('journey')} />
            ) : activeTab === 'history' ? (
              <HistoryScreen history={history} onNewRequest={() => setPage('journey')} />
            ) : (
              <ProfileScreen
                name={profileName}
                storageError={storageError}
                onSaveName={handleSaveName}
                onThemeChange={changeTheme}
                onClearData={handleClearData}
              />
            )}
          </MainShell>
        ) : page === 'journey' ? (
          <JourneyScreen
            name={profileName}
            hasEnrollment={Boolean(enrollment && isHalisiApiConfigured())}
            onBack={() => setPage('main')}
            onStart={beginJourney}
          />
        ) : page === 'enrollment' ? (
          <EnrollmentScreen onContinue={handleEnrollment} storageError={storageError} />
        ) : page === 'verification' ? (
          <VerificationScreen enrollment={enrollment} onContinue={() => setPage('finance')} />
        ) : page === 'finance' ? (
          <FinanceScreen
            loanAmount={loanAmount}
            annualIncome={annualIncome}
            onLoanAmount={setLoanAmount}
            onAnnualIncome={setAnnualIncome}
            onContinue={() => setPage('questions')}
          />
        ) : page === 'questions' ? (
          <QuestionsScreen
            loanAmount={loanAmount}
            annualIncome={annualIncome}
            answers={answers}
            onAnswer={(id, value) => setAnswers((current) => ({ ...current, [id]: value }))}
            onResult={handleResult}
          />
        ) : (
          <ResultScreen result={risk} onRestart={() => { setActiveTab('home'); setPage('main'); }} storageError={storageError} />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function selectRiskFields(result: RiskResult): RiskResult {
  return {
    final_risk_level: typeof result.final_risk_level === 'string' ? result.final_risk_level : undefined,
    riskLevel: typeof result.riskLevel === 'string' ? result.riskLevel : undefined,
    final_interest_rate: typeof result.final_interest_rate === 'string' ? result.final_interest_rate : undefined,
    decision_reason: typeof result.decision_reason === 'string' ? result.decision_reason : undefined,
    advisory: typeof result.advisory === 'string' ? result.advisory : undefined,
  };
}

function LoadingScreen() {
  const { palette, isDark } = useAppTheme();
  return (
    <View style={[styles.loading, { backgroundColor: palette.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ActivityIndicator color={palette.primary} />
      <Text style={{ marginTop: 12, color: palette.textSecondary, fontSize: 13 }}>Préparation de votre espace…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
