import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/colors';

export default function HealthBar({
  current = 0,
  max = 100,
  color,
  height = 10,
  label,
  valueText,
  style,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const fillColor = color || colors.danger;
  const safeMax = max > 0 ? max : 1;
  const clampedRatio = Math.max(0, Math.min(1, current / safeMax));
  const animatedProgress = useRef(new Animated.Value(clampedRatio)).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: clampedRatio,
      duration: 320,
      useNativeDriver: false,
    }).start();
  }, [clampedRatio, animatedProgress]);

  const widthInterpolated = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[styles.wrapper, style]}
      accessible={true}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: safeMax, now: current }}
    >
      {(label || valueText) ? (
        <View style={styles.headerRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {valueText ? <Text style={styles.valueText}>{valueText}</Text> : null}
        </View>
      ) : null}

      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: widthInterpolated,
              backgroundColor: fillColor,
              height,
            },
          ]}
        />
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: 6,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textSecondary,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
    },
    valueText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.textPrimary,
    },
    track: {
      width: '100%',
      backgroundColor: colors.background,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    fill: {
      borderRadius: 999,
    },
  });
}
