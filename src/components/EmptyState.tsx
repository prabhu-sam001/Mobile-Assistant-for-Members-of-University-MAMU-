import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { MamuMascot, MascotPose } from './MamuMascot';
import { BrandColors, Typography, Spacing, BorderRadius } from '../constants/theme';

interface EmptyStateProps {
  title: string;
  description: string;
  mascotPose?: MascotPose;
  action?: React.ReactNode;
  style?: ViewStyle;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  mascotPose = 'thinking',
  action,
  style,
}) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.mascotWrapper}>
        <MamuMascot size={110} pose={mascotPose} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {action ? <View style={styles.actionContainer}>{action}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
  },
  mascotWrapper: {
    marginBottom: Spacing.base,
  },
  title: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: Typography.fontSizes.base,
    color: BrandColors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 300,
  },
  actionContainer: {
    marginTop: Spacing.lg,
  },
});
