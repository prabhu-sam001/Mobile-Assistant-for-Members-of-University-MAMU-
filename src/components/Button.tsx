import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'orange' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  size = 'md',
}) => {
  const getContainerStyle = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondary;
      case 'outline':
        return styles.outline;
      case 'orange':
        return styles.orange;
      case 'ghost':
        return styles.ghost;
      case 'primary':
      default:
        return styles.primary;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondaryText;
      case 'outline':
        return styles.outlineText;
      case 'orange':
        return styles.orangeText;
      case 'ghost':
        return styles.ghostText;
      case 'primary':
      default:
        return styles.primaryText;
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'sm':
        return styles.sizeSm;
      case 'lg':
        return styles.sizeLg;
      case 'md':
      default:
        return styles.sizeMd;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        getContainerStyle(),
        getSizeStyle(),
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' || variant === 'orange' ? '#FFFFFF' : BrandColors.primary}
          size="small"
        />
      ) : (
        <>
          {icon ? <>{icon}</> : null}
          <Text style={[styles.baseText, getTextStyle(), textStyle]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  sizeSm: {
    height: 40,
    paddingHorizontal: Spacing.base,
  },
  sizeMd: {
    height: 52,
    paddingHorizontal: Spacing.lg,
  },
  sizeLg: {
    height: 58,
    paddingHorizontal: Spacing.xl,
  },
  primary: {
    backgroundColor: BrandColors.primary,
    ...Shadows.subtle,
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeights.bold,
  },
  secondary: {
    backgroundColor: BrandColors.softLavender,
  },
  secondaryText: {
    color: BrandColors.primary,
    fontWeight: Typography.fontWeights.bold,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: BrandColors.border,
  },
  outlineText: {
    color: BrandColors.textPrimary,
    fontWeight: Typography.fontWeights.semiBold,
  },
  orange: {
    backgroundColor: BrandColors.lightOrange,
    ...Shadows.subtle,
  },
  orangeText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeights.bold,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: BrandColors.primary,
    fontWeight: Typography.fontWeights.semiBold,
  },
  baseText: {
    fontSize: Typography.fontSizes.base,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.6,
  },
});
