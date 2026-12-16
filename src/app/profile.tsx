import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { MamuMascot } from '../components/MamuMascot';
import { ScreenHeader } from '../components/ScreenHeader';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../constants/theme';
import { initializeCampusSampleData } from '../services/seedService';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, user, logout, updateStudentProfile } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [department, setDepartment] = useState(profile?.department || 'Computer Science');
  const [semester, setSemester] = useState(profile?.semester || '6th Semester');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await updateStudentProfile({
        department: department.trim(),
        semester: semester.trim(),
        bio: bio.trim(),
      });
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (err) {
      Alert.alert('Error', 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of MAMU?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            router.replace('/login');
          } catch (err) {
            Alert.alert('Error', 'Unable to log out.');
          }
        },
      },
    ]);
  };

  const handleSeedSampleData = async () => {
    try {
      setSeeding(true);
      await initializeCampusSampleData();
      Alert.alert(
        'Campus Data Synced 🌟',
        'Sample campus peer profiles and featured opportunities have been synchronized in Firestore.'
      );
    } catch (err) {
      Alert.alert('Sync Error', 'Unable to sync sample data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="Student Profile"
        subtitle="Manage your campus profile & preferences"
        showBack
        onBack={() => router.back()}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.mascotGlow}>
            <MamuMascot size={80} pose="happy" />
          </View>
          <Text style={styles.nameText}>
            {profile?.fullName || user?.displayName || 'Campus Student'}
          </Text>
          <Text style={styles.emailText}>{profile?.email || user?.email}</Text>

          <View style={styles.badgesRow}>
            <Badge label={`USN: ${profile?.usn || 'N/A'}`} variant="purple" size="sm" />
            <Badge label={profile?.role === 'admin' ? 'Campus Admin' : 'Student'} variant="orange" size="sm" />
          </View>
        </View>

        {/* Edit or View Profile Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Academic Information</Text>
            {!isEditing ? (
              <Pressable
                onPress={() => setIsEditing(true)}
                style={styles.editBtn}
                hitSlop={8}
              >
                <Ionicons name="create-outline" size={16} color={BrandColors.primary} />
                <Text style={styles.editBtnText}>Edit</Text>
              </Pressable>
            ) : null}
          </View>

          {isEditing ? (
            <View style={styles.formContainer}>
              <Input
                label="Department / Branch"
                placeholder="e.g. Computer Science, Mechanical..."
                value={department}
                onChangeText={setDepartment}
              />
              <Input
                label="Semester"
                placeholder="e.g. 6th Semester"
                value={semester}
                onChangeText={setSemester}
              />
              <Input
                label="Campus Bio"
                placeholder="Brief intro about yourself..."
                multiline
                numberOfLines={3}
                style={{ height: 70, textAlignVertical: 'top', paddingTop: 8 }}
                value={bio}
                onChangeText={setBio}
              />

              <View style={styles.editActions}>
                <Button
                  title="Save Changes"
                  onPress={handleSaveProfile}
                  loading={saving}
                  size="sm"
                  variant="primary"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Cancel"
                  onPress={() => setIsEditing(false)}
                  size="sm"
                  variant="outline"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : (
            <View style={styles.infoList}>
              <View style={styles.infoRow}>
                <Ionicons name="school-outline" size={18} color={BrandColors.primary} />
                <View style={styles.infoTextCol}>
                  <Text style={styles.infoLabel}>Department</Text>
                  <Text style={styles.infoVal}>{profile?.department || 'Not set'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="time-outline" size={18} color={BrandColors.primary} />
                <View style={styles.infoTextCol}>
                  <Text style={styles.infoLabel}>Semester</Text>
                  <Text style={styles.infoVal}>{profile?.semester || 'Not set'}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="information-circle-outline" size={18} color={BrandColors.primary} />
                <View style={styles.infoTextCol}>
                  <Text style={styles.infoLabel}>Campus Bio</Text>
                  <Text style={styles.infoVal}>{profile?.bio || 'No bio yet.'}</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* SkillSwap Stats */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>SkillSwap Profile</Text>
          <View style={styles.skillStatsRow}>
            <View style={styles.skillStatBox}>
              <Text style={styles.statCount}>{(profile?.skillsTeach || []).length}</Text>
              <Text style={styles.statLabel}>Skills Teaching</Text>
            </View>
            <View style={[styles.skillStatBox, { borderLeftWidth: 1, borderLeftColor: BrandColors.border }]}>
              <Text style={[styles.statCount, { color: '#D97A26' }]}>
                {(profile?.skillsLearn || []).length}
              </Text>
              <Text style={styles.statLabel}>Skills Learning</Text>
            </View>
          </View>
        </View>

        {/* Developer & Demo Utilities */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Demo & Campus Data Sync</Text>
          <Text style={styles.sectionDesc}>
            Populate realistic campus peers for SkillSwap and verified opportunities in Firestore.
          </Text>
          <Button
            title="Sync Sample Campus Data"
            onPress={handleSeedSampleData}
            loading={seeding}
            size="sm"
            variant="secondary"
            icon={<Ionicons name="cloud-download-outline" size={16} color={BrandColors.primary} />}
            style={{ marginTop: Spacing.sm }}
          />
        </View>

        {/* Logout Button */}
        <Button
          title="Sign Out of MAMU"
          onPress={handleLogout}
          variant="outline"
          icon={<Ionicons name="log-out-outline" size={18} color={BrandColors.danger} />}
          textStyle={{ color: BrandColors.danger }}
          style={styles.logoutBtn}
        />

        <Text style={styles.brandFooter}>MAMU • “Mamu hai na!” • v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.md,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.card,
  },
  mascotGlow: {
    marginBottom: Spacing.sm,
  },
  nameText: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.black,
    color: BrandColors.textPrimary,
  },
  emailText: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.md,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.subtle,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  sectionDesc: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editBtnText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
  formContainer: {
    marginTop: Spacing.xs,
  },
  editActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  infoList: {
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  infoTextCol: {
    flex: 1,
  },
  infoLabel: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
  },
  infoVal: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
    marginTop: 1,
  },
  skillStatsRow: {
    flexDirection: 'row',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  skillStatBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  statCount: {
    fontSize: Typography.fontSizes.xxl,
    fontWeight: Typography.fontWeights.black,
    color: BrandColors.primary,
  },
  statLabel: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  logoutBtn: {
    borderColor: '#F9D0D2',
    backgroundColor: '#FFFFFF',
    marginTop: Spacing.xs,
  },
  brandFooter: {
    textAlign: 'center',
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textMuted,
    marginTop: Spacing.sm,
    letterSpacing: 1,
  },
});
