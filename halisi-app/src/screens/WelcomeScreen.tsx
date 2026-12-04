import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '../components';
import { useAppTheme } from '../themeProvider';

export default function WelcomeScreen({ onContinue }: { onContinue: () => void }) {
  const { palette, sharedStyles, isDark } = useAppTheme();
  const styles = createStyles(palette);
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 650, useNativeDriver: true }).start();
  }, [entrance]);

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[sharedStyles.safe, styles.safe]}>
      <StatusBar style="light" />
      <Animated.View style={[styles.hero, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>H</Text></View>
          <Text style={styles.brandName}>HALISI</Text>
          <View style={styles.artHalo} />
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Vos ambitions méritent de grandir.</Text>
          <Text style={styles.description}>Une évaluation financière pensée pour les projets de votre activité.</Text>
          <View style={styles.interests}>
            <View style={styles.interest}><Text style={styles.interestMark}>✦</Text><Text style={styles.interestText}>Pensé pour les entrepreneurs</Text></View>
            <View style={styles.interest}><Text style={styles.interestMark}>↗</Text><Text style={styles.interestText}>Évaluation Halisi</Text></View>
          </View>
        </View>
        <Button label="Entrer dans mon espace" onPress={onContinue} />
      </Animated.View>
    </SafeAreaView>
  );
}

function createStyles(palette: ReturnType<typeof useAppTheme>['palette']) {
  return StyleSheet.create({
    safe: { padding: 10, backgroundColor: palette.primaryDark },
    hero: { flex: 1, justifyContent: 'space-between', overflow: 'hidden', padding: 22, borderRadius: 20, backgroundColor: palette.primaryDark },
    brandRow: { flexDirection: 'row', alignItems: 'center' },
    brandMark: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
    brandMarkText: { color: '#166B55', fontSize: 24, fontWeight: '900' },
    brandName: { marginLeft: 11, color: '#FFFFFF', fontSize: 15, letterSpacing: 2.5, fontWeight: '900' },
    artHalo: { position: 'absolute', top: -63, right: -80, width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(72,148,118,0.14)' },
    content: { flex: 1, justifyContent: 'center', paddingVertical: 28 },
    title: { maxWidth: 360, color: '#FFFFFF', fontSize: 39, lineHeight: 46, letterSpacing: -0.8, fontWeight: '800' },
    description: { maxWidth: 320, marginTop: 13, color: '#D5E6DF', fontSize: 16, lineHeight: 24 },
    interests: { marginTop: 28, gap: 12 },
    interest: { flexDirection: 'row', alignItems: 'center' },
    interestMark: { width: 25, color: '#E5B86F', fontSize: 18, fontWeight: '800' },
    interestText: { color: '#E8F1EC', fontSize: 14, fontWeight: '700' },
  });
}
