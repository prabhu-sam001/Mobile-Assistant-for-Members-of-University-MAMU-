import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { BrandColors, Typography, Spacing, BorderRadius } from '../constants/theme';

export type BadgeVariant = 'purple' | 'orange' | 'green' | 'red' | 'blue' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'purple',
  size = 'md',
  style,
  textStyle,
  icon,
}) => {
  const getBadgeStyle = () => {
    switch (variant) {
      case 'orange':
        return {
          backgroundColor: BrandColors.orangeSubtle,
          borderColor: '#FFE0C2',
          textColor: '#D97A26',
        };
      case 'green':
        return {
          backgroundColor: BrandColors.successSubtle,
          borderColor: '#C3E8D8',
          textColor: '#2E8B62',
        };
      case 'red':
        return {
          backgroundColor: BrandColors.dangerSubtle,
          borderColor: '#F9D0D2',
          textColor: '#C73E42',
        };
      case 'blue':
        return {
          backgroundColor: BrandColors.infoSubtle,
          borderColor: '#D4E4F9',
          textColor: '#3A6EA5',
        };
      case 'neutral':
        return {
          backgroundColor: '#F3F0FA',
          borderColor: BrandColors.border,
          textColor: BrandColors.textSecondary,
        };
      case 'purple':
      default:
        return {
          backgroundColor: BrandColors.softLavender,
          borderColor: '#E2D5FC',
          textColor: BrandColors.primaryDark,
        };
    }
  };

  const currentVariant = getBadgeStyle();

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        {
          backgroundColor: currentVariant.backgroundColor,
          borderColor: currentVariant.borderColor,
        },
        style,
      ]}
    >
      {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
      <Text
        style={[
          styles.text,
          size === 'sm' ? styles.textSm : styles.textMd,
          { color: currentVariant.textColor },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: BorderRadius.round,
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  iconContainer: {
    marginRight: 4,
  },
  text: {
    fontWeight: Typography.fontWeights.semiBold,
  },
  textSm: {
    fontSize: Typography.fontSizes.xs,
  },
  textMd: {
    fontSize: Typography.fontSizes.sm,
  },
});
