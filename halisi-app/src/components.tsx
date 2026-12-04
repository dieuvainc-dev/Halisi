import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useAppTheme } from './themeProvider';

export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const { sharedStyles: s } = useAppTheme();
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary ? s.buttonSecondary : s.buttonPrimary,
        (disabled || pressed) && s.buttonPressed,
      ]}
    >
      <Text style={[s.buttonText, secondary ? s.buttonTextSecondary : s.buttonTextPrimary]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Message({ text }: { text: string }) {
  const { sharedStyles: s } = useAppTheme();
  return <View style={s.message}><Text style={s.messageText}>{text}</Text></View>;
}

export type MainTab = 'home' | 'history' | 'profile';
export type RiskCategory = 'low' | 'medium' | 'high' | 'unknown';

export function getRiskCategory(value?: string): RiskCategory {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'low' || normalized === 'low risk') return 'low';
  if (normalized === 'medium' || normalized === 'medium risk') return 'medium';
  if (normalized === 'high' || normalized === 'high risk') return 'high';
  return 'unknown';
}

// Ce repère catégoriel met en évidence la réponse reçue, sans fabriquer de score numérique.
export function RiskCategoryChart({
  value,
  caption,
  compact = false,
}: {
  value?: string;
  caption: string;
  compact?: boolean;
}) {
  const { palette } = useAppTheme();
  const selected = getRiskCategory(value);
  const categories: Array<{ id: Exclude<RiskCategory, 'unknown'>; label: string }> = [
    { id: 'low', label: 'Faible' },
    { id: 'medium', label: 'Modéré' },
    { id: 'high', label: 'Élevé' },
  ];
  const selectedLabel = categories.find((category) => category.id === selected)?.label || 'Non précisé';

  return (
    <View style={{ marginBottom: compact ? 0 : 14 }}>
      <Text style={{ marginBottom: 8, color: palette.textSecondary, fontSize: compact ? 12 : 14, fontWeight: '600' }}>
        {caption}
      </Text>
      <View
        accessible
        accessibilityLabel={`${caption} : ${selectedLabel}`}
        style={{ flexDirection: 'row', gap: 6 }}
      >
        {categories.map((category) => {
          const active = selected === category.id;
          return (
            <View
              key={category.id}
              style={{
                flex: 1,
                minHeight: compact ? 34 : 43,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 5,
                paddingVertical: compact ? 6 : 9,
                borderRadius: compact ? 9 : 12,
                backgroundColor: active ? palette.primary : palette.surfaceMuted,
              }}
            >
              <Text style={{
                color: active ? palette.background : palette.textSecondary,
                fontSize: compact ? 12 : 14,
                fontWeight: active ? '800' : '600',
              }}>
                {category.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export function BottomTabs({
  active,
  onChange,
}: {
  active: MainTab;
  onChange: (tab: MainTab) => void;
}) {
  const { palette } = useAppTheme();
  const tabs: Array<{ id: MainTab; label: string; glyph: string }> = [
    { id: 'home', label: 'Accueil', glyph: '⌂' },
    { id: 'history', label: 'Historique', glyph: '◷' },
    { id: 'profile', label: 'Profil', glyph: '' },
  ];
  const activeIndex = tabs.findIndex((tab) => tab.id === active);
  const activePosition = useRef(new Animated.Value(activeIndex)).current;
  const [containerWidth, setContainerWidth] = useState(0);
  const itemWidth = Math.max(0, (containerWidth - 14) / tabs.length);

  useEffect(() => {
    Animated.spring(activePosition, {
      toValue: activeIndex,
      stiffness: 190,
      damping: 22,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, activePosition]);

  return (
    <View
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
      style={{ position: 'relative', flexDirection: 'row', marginHorizontal: 16, marginTop: 8, marginBottom: 4, paddingHorizontal: 6, paddingVertical: 6, overflow: 'hidden', borderRadius: 21, borderWidth: 1, borderColor: palette.border, backgroundColor: palette.surfaceMuted }}
    >
      {itemWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 6,
            bottom: 6,
            left: 6,
            width: itemWidth,
            borderRadius: 15,
            backgroundColor: palette.primaryLight,
            transform: [{
              translateX: activePosition.interpolate({
                inputRange: [0, 1, 2],
                outputRange: [0, itemWidth, itemWidth * 2],
              }),
            }],
          }}
        />
      )}
      {tabs.map((tab, index) => {
        const selected = tab.id === active;
        const iconScale = activePosition.interpolate({
          inputRange: [0, 1, 2],
          outputRange: tabs.map((_, itemIndex) => itemIndex === index ? 1.17 : 1),
          extrapolate: 'clamp',
        });
        return (
          <Pressable
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            key={tab.id}
            onPress={() => onChange(tab.id)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 58, paddingVertical: 4, borderRadius: 15 }}
          >
            <Animated.View style={{ height: 29, justifyContent: 'center', alignItems: 'center', transform: [{ scale: iconScale }] }}>
              {tab.id === 'profile'
                ? <PersonGlyph color={selected ? palette.primary : palette.textSecondary} />
                : <Text style={{ color: selected ? palette.primary : palette.textSecondary, fontSize: 28, lineHeight: 30, fontWeight: '700' }}>{tab.glyph}</Text>}
            </Animated.View>
            <Text style={{ marginTop: 2, color: selected ? palette.primary : palette.textSecondary, fontSize: 13, fontWeight: selected ? '800' : '600' }}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function PersonGlyph({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 27, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={{ position: 'absolute', top: 1, width: 9, height: 9, borderRadius: 5, backgroundColor: color }} />
      <View style={{ width: 20, height: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12, backgroundColor: color }} />
    </View>
  );
}
