import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { useAppTheme } from '../../../theme/theme';

/** Lightweight horizontal bar that grows to `fraction` (0–1). */
export function StatBar({
  fraction,
  color,
  height = 10,
  testID,
}: {
  fraction: number;
  color: string;
  height?: number;
  testID?: string;
}) {
  const { theme } = useAppTheme();
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, fraction));
  const progress = useRef(new Animated.Value(reduced ? clamped : 0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: clamped,
      duration: reduced ? 0 : 600,
      // Width is a layout property, so the JS driver is required.
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [clamped, progress, reduced]);

  return (
    <View
      testID={testID}
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: theme.colors.surfaceSecondary,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            borderRadius: height / 2,
            backgroundColor: color,
            width: progress.interpolate({
              inputRange: [0, 1],
              outputRange: ['0%', '100%'],
            }),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: { height: '100%' },
});
