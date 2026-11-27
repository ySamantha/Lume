import { useMemo } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme/colors';

export default function Input({ label, containerStyle, style, ...rest }) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={colors.textSecondary}
        keyboardAppearance={isDark ? 'dark' : 'light'}
        accessibilityLabel={label || rest.placeholder}
        {...rest} // sempre como ultima prop (padrao my-list)
      />
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      width: '100%',
      gap: 6,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.textSecondary,
      letterSpacing: 0.3,
      textTransform: 'uppercase',
    },
    input: {
      width: '100%',
      height: 48,
      backgroundColor: colors.background,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 14,
      fontSize: 15,
      color: colors.textPrimary,
    },
  });
}
