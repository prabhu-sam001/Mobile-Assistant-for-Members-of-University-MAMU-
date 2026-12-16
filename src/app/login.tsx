import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { loginStudent, resetStudentPassword, getFriendlyAuthErrorMessage } from '../services/authService';
import { MamuMascot } from '../components/MamuMascot';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { BrandColors, Typography, Spacing, BorderRadius } from '../constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleLogin = async () => {
    setFormError('');
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setFormError('Please enter your college email.');
      return;
    }
    if (!password) {
      setFormError('Please enter your account password.');
      return;
    }

    try {
      setLoading(true);
      await loginStudent(cleanEmail, password);
      // Replace with tabs dashboard
      router.replace('/(tabs)');
    } catch (error: any) {
      console.warn('Login failure:', error);
      const errIdentifier = error?.code || error?.message || '';
      const friendlyMessage = getFriendlyAuthErrorMessage(errIdentifier);
      setFormError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      Alert.alert(
        'Email Required',
        'Please type your registered college email in the email field above, then tap "Forgot password?".'
      );
      return;
    }

    try {
      setResetLoading(true);
      await resetStudentPassword(cleanEmail);
      Alert.alert(
        'Password Reset Email Sent',
        `A password reset link has been dispatched to ${cleanEmail}. Please check your inbox or spam folder.`
      );
    } catch (error: any) {
      const msg = getFriendlyAuthErrorMessage(error?.code || '');
      Alert.alert('Reset Failed', msg);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContainer,
          { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + Spacing.lg },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Navigation */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        {/* Mascot & Header */}
        <View style={styles.header}>
          <View style={styles.mascotBadge}>
            <MamuMascot size={75} pose="happy" />
          </View>
          <Text style={styles.brandTitle}>MAMU</Text>
          <Text style={styles.title}>Welcome back, friend!</Text>
          <Text style={styles.subtitle}>
            Your campus community is waiting for you.
          </Text>
        </View>

        {/* Error banner */}
        {formError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{formError}</Text>
          </View>
        ) : null}

        {/* Form Fields */}
        <View style={styles.form}>
          <Input
            label="College Email"
            placeholder="student@campus.edu"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon="mail-outline"
            value={email}
            onChangeText={(txt) => {
              setEmail(txt);
              if (formError) setFormError('');
            }}
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            isPassword
            leftIcon="lock-closed-outline"
            value={password}
            onChangeText={(txt) => {
              setPassword(txt);
              if (formError) setFormError('');
            }}
          />

          {/* Forgot password */}
          <Pressable
            onPress={handleForgotPassword}
            disabled={resetLoading}
            style={styles.forgotPassword}
            hitSlop={10}
          >
            <Text style={styles.forgotPasswordText}>
              {resetLoading ? 'Sending reset link...' : 'Forgot password?'}
            </Text>
          </Pressable>

          {/* Login button */}
          <Button
            title="Log In"
            onPress={handleLogin}
            loading={loading}
            style={styles.loginButton}
          />
        </View>

        {/* Footer / Create account */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>New to MAMU?</Text>
          <Pressable onPress={() => router.push('/register')} hitSlop={10}>
            <Text style={styles.createAccountText}> Create Account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: Spacing.lg,
    paddingVertical: Spacing.xs,
  },
  backButtonText: {
    color: BrandColors.primary,
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  mascotBadge: {
    marginBottom: Spacing.sm,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: Typography.fontWeights.black,
    letterSpacing: 4,
    color: BrandColors.primaryDark,
  },
  title: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.extraBold,
    color: BrandColors.textPrimary,
    marginTop: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSizes.base,
    color: BrandColors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  errorBanner: {
    backgroundColor: BrandColors.dangerSubtle,
    borderWidth: 1,
    borderColor: '#F9D0D2',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  errorBannerText: {
    color: BrandColors.danger,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.medium,
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.lg,
    marginTop: -Spacing.xs,
  },
  forgotPasswordText: {
    color: BrandColors.primary,
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
  },
  loginButton: {
    marginTop: Spacing.xs,
    height: 54,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  footerText: {
    fontSize: Typography.fontSizes.base,
    color: BrandColors.textSecondary,
  },
  createAccountText: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
});
