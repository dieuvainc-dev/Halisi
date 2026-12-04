import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, type MainTab } from '../components';
import { useAppTheme } from '../themeProvider';

export function MainShell({
  active,
  onTabChange,
  children,
}: {
  active: MainTab;
  onTabChange: (tab: MainTab) => void;
  children: React.ReactNode;
}) {
  const { palette } = useAppTheme();
  const transition = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    transition.setValue(0);
    Animated.timing(transition, {
      toValue: 1,
      duration: 230,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [active, transition]);

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: palette.background }}>
      <Animated.View style={{ flex: 1, opacity: transition, transform: [{ translateX: transition.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        <View style={{ flex: 1 }}>{children}</View>
      </Animated.View>
      <BottomTabs active={active} onChange={onTabChange} />
    </SafeAreaView>
  );
}
