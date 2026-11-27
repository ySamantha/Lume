import { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../theme/colors';

export default function Button({
  title,
  variant = 'primary',
  disabled = false,
  style,
  textStyle,
  children,
  ...rest
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const variantStyles = {
    primary: styles.primaryButton,
    secondary: styles.secondaryButton,
    danger: styles.dangerButton,
    ghost: styles.ghostButton,
  };

  const variantTextStyles = {
    primary: styles.primaryText,
    secondary: styles.secondaryText,
    danger: styles.dangerText,
    ghost: styles.ghostText,
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        variantStyles[variant] || styles.primaryButton,
        disabled && styles.disabledButton,
        style,
      ]}
      {...rest}
    >
      {children ? (
        children
      ) : (
        <Text
          style={[
            styles.text,
            variantTextStyles[variant] || styles.primaryText,
            disabled && styles.disabledText,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    button: {
      minHeight: 46,
      paddingHorizontal: 18,
      paddingVertical: 11,
      borderRadius: 8,
      borderWidth: 1,
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'row',
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    dangerButton: {
      backgroundColor: colors.surface,
      borderColor: colors.danger,
    },
    ghostButton: {
      backgroundColor: 'transparent',
      borderColor: colors.border,
      minHeight: 34,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    disabledButton: {
      opacity: 0.45,
    },
    text: {
      fontSize: 15,
      fontWeight: '700',
      letterSpacing: 0.2,
    },
    primaryText: {
      color: colors.onPrimary,
    },
    secondaryText: {
      color: colors.textPrimary,
    },
    dangerText: {
      color: colors.danger,
    },
    ghostText: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    disabledText: {
      color: colors.textSecondary,
    },
  });
}
