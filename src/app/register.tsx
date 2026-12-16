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
import { registerStudent, getFriendlyAuthErrorMessage } from '../services/authService';
import { MamuMascot } from '../components/MamuMascot';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { BrandColors, Typography, Spacing, BorderRadius } from '../constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [usn, setUsn] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Field validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};

    if (!fullName.trim()) {
      errs.fullName = 'Please enter your full name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      errs.email = 'Please enter your college email.';
    } else if (!emailRegex.test(email.trim())) {
      errs.email = 'Enter a valid college email format (e.g. name@college.edu).';
    }

    if (!usn.trim()) {
      errs.usn = 'Please enter your USN / Student ID.';
    } else if (usn.trim().length < 3) {
      errs.usn = 'Student ID must have at least 3 characters.';
    }

    if (!password) {
      errs.password = 'Please create a password.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Confirm your password.';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) {
      return;
    }

    try {
      setLoading(true);
      await registerStudent(fullName, email, usn, password);

      Alert.alert(
        'Welcome to MAMU! 🎉',
        'Your student account has been created. Mamu hai na!',
        [
          {
            text: 'Explore Campus',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
    } catch (error: any) {
      console.warn('Registration failed:', error);
      const errIdentifier = error?.code || error?.message || '';
      const friendlyMsg = getFriendlyAuthErrorMessage(errIdentifier);
      Alert.alert('Registration Failed', friendlyMsg);
    } finally {
      setLoading(false);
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
          { paddingTop: insets.top + Spacing.md, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back navigation */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        {/* Header & Mascot */}
        <View style={styles.header}>
          <View style={styles.mascotBadge}>
            <MamuMascot size={75} pose="celebrating" />
          </View>
          <Text style={styles.brandTitle}>MAMU</Text>
          <Text style={styles.title}>Join the MAMU family!</Text>
          <Text style={styles.subtitle}>
            Your one-stop digital hub for everything campus.
          </Text>
        </View>

        {/* Input Form */}
        <View style={styles.form}>
          <Input
            label="Full Name"
            placeholder="e.g. Rahul Sharma"
            autoCapitalize="words"
            leftIcon="person-outline"
            value={fullName}
            error={errors.fullName}
            onChangeText={(txt) => {
              setFullName(txt);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
            }}
          />

          <Input
            label="College Email"
            placeholder="e.g. rahul.cs@campus.edu"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon="mail-outline"
            value={email}
            error={errors.email}
            onChangeText={(txt) => {
              setEmail(txt);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
          />

          <Input
            label="USN / Student ID"
            placeholder="e.g. 1MS22CS088"
            autoCapitalize="characters"
            leftIcon="id-card-outline"
            value={usn}
            error={errors.usn}
            onChangeText={(txt) => {
              setUsn(txt);
              if (errors.usn) setErrors((prev) => ({ ...prev, usn: '' }));
            }}
          />

          <Input
            label="Password"
            placeholder="Minimum 6 characters"
            isPassword
            leftIcon="lock-closed-outline"
            value={password}
            error={errors.password}
            onChangeText={(txt) => {
              setPassword(txt);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
          />

          <Input
            label="Confirm Password"
            placeholder="Re-enter your password"
            isPassword
            leftIcon="shield-checkmark-outline"
            value={confirmPassword}
            error={errors.confirmPassword}
            onChangeText={(txt) => {
              setConfirmPassword(txt);
              if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }}
          />

          <Button
            title="Create Student Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.submitButton}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable onPress={() => router.replace('/login')} hitSlop={10}>
            <Text style={styles.loginLink}> Log In</Text>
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
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  backButtonText: {
    color: BrandColors.primary,
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  mascotBadge: {
    marginBottom: Spacing.xs,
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
  form: {
    width: '100%',
  },
  submitButton: {
    marginTop: Spacing.md,
    height: 54,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    fontSize: Typography.fontSizes.base,
    color: BrandColors.textSecondary,
  },
  loginLink: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
});
