import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { MamuMascot } from '../components/MamuMascot';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { initializeCampusSampleData } from '../services/seedService';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, loading } = useAuth();

  // If user is already logged in, navigate straight to the dashboard
  useEffect(() => {
    if (!loading && user) {
      router.replace('/(tabs)');
    }
  }, [user, loading]);

  // Seed sample data in the background if empty
  useEffect(() => {
    initializeCampusSampleData();
  }, []);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: BrandColors.warmBackground }]}>
        <MamuMascot size={100} pose="happy" />
        <ActivityIndicator
          size="large"
          color={BrandColors.primary}
          style={{ marginTop: Spacing.lg }}
        />
        <Text style={styles.loadingText}>Loading MAMU...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + Spacing.lg }]}>
      {/* Soft background ambient circles */}
      <View style={styles.ambientTop} />
      <View style={styles.ambientBottom} />

      {/* Brand Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Text style={styles.logoText}>MAMU</Text>
        </View>
        <View style={styles.taglineBadge}>
          <Text style={styles.taglineText}>Mamu hai na!</Text>
        </View>
      </View>

      {/* Hero Mascot Illustration Section */}
      <View style={styles.mascotSection}>
        <View style={styles.mascotCircle}>
          <MamuMascot size={150} pose="waving" />
        </View>
      </View>

      {/* Content & Action Section */}
      <View style={styles.bottomSection}>
        <Text style={styles.heading}>Your Campus.{'\n'}Your People.{'\n'}Your Mamu.</Text>
        <Text style={styles.description}>
          The friendly all-in-one digital companion for your college journey. Connect with peers, solve campus issues, swap skills, and discover dream career opportunities.
        </Text>

        {/* Feature Highlights Pills */}
        <View style={styles.featurePills}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>CampusFix</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>SkillSwap</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>CareerMate</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>Opportunities</Text>
          </View>
        </View>

        {/* Get Started Button */}
        <Pressable
          style={({ pressed }) => [styles.getStartedButton, pressed && styles.buttonPressed]}
          onPress={() => router.push('/register')}
        >
          <Text style={styles.getStartedText}>Get Started</Text>
          <Text style={styles.getStartedArrow}>→</Text>
        </Pressable>

        {/* Login Option */}
        <View style={styles.loginRow}>
          <Text style={styles.existingText}>Already a member?</Text>
          <Pressable onPress={() => router.push('/login')} hitSlop={10}>
            <Text style={styles.loginLink}> Log In</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSizes.base,
    color: BrandColors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  ambientTop: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: BrandColors.softLavender,
    opacity: 0.65,
  },
  ambientBottom: {
    position: 'absolute',
    bottom: -60,
    left: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: BrandColors.orangeSubtle,
    opacity: 0.6,
  },
  header: {
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 36,
    fontWeight: Typography.fontWeights.black,
    letterSpacing: 6,
    color: BrandColors.primaryDark,
  },
  taglineBadge: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    backgroundColor: BrandColors.softLavender,
    borderWidth: 1,
    borderColor: '#E1D4FB',
  },
  taglineText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
    letterSpacing: 1,
  },
  mascotSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.sm,
  },
  mascotCircle: {
    width: Math.min(width * 0.58, 230),
    height: Math.min(width * 0.58, 230),
    borderRadius: 115,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: BrandColors.softLavender,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  bottomSection: {
    width: '100%',
  },
  heading: {
    fontSize: 27,
    fontWeight: Typography.fontWeights.black,
    color: BrandColors.textPrimary,
    lineHeight: 33,
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
    lineHeight: 21,
    marginBottom: Spacing.md,
  },
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  pill: {
    backgroundColor: BrandColors.softLavender,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: BorderRadius.round,
  },
  pillText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
  getStartedButton: {
    height: 56,
    backgroundColor: BrandColors.primary,
    borderRadius: BorderRadius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.floating,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
  },
  getStartedArrow: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: Typography.fontWeights.bold,
    marginLeft: Spacing.sm,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  existingText: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
  },
  loginLink: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
});
