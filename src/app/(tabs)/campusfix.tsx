import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../context/AuthContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Badge } from '../../components/Badge';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import {
  submitCampusIssue,
  subscribeToCampusIssues,
  toggleIssueUpvote,
  deleteCampusIssue,
  updateIssueStatus,
} from '../../services/campusFixService';
import { CampusFixIssue, CampusFixCategory, CampusFixStatus } from '../../types/campusFix';

const CATEGORIES: CampusFixCategory[] = [
  'Infrastructure',
  'Electrical',
  'Internet/Wi-Fi',
  'Cleanliness',
  'Classroom',
  'Other',
];

const CATEGORY_ICONS: Record<CampusFixCategory, keyof typeof Ionicons.glyphMap> = {
  Infrastructure: 'construct-outline',
  Electrical: 'flash-outline',
  'Internet/Wi-Fi': 'wifi-outline',
  Cleanliness: 'trash-outline',
  Classroom: 'school-outline',
  Other: 'help-circle-outline',
};

export default function CampusFixScreen() {
  const insets = useSafeAreaInsets();
  const { profile, user } = useAuth();

  const [issues, setIssues] = useState<CampusFixIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<CampusFixCategory | 'All'>('All');
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');

  // Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CampusFixCategory>('Infrastructure');
  const [location, setLocation] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);

  // Subscribe to issues
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToCampusIssues((data) => {
      setIssues(data);
      setLoading(false);
    }, selectedCategory);

    return () => unsubscribe();
  }, [selectedCategory]);

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.6,
      });

      if (!result.canceled && result.assets[0].uri) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err) {
      Alert.alert('Image Picker', 'Unable to access photos library.');
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !location.trim()) {
      Alert.alert('Incomplete details', 'Please fill in title, description, and location.');
      return;
    }

    if (!user || !profile) {
      Alert.alert('Authentication required', 'Please sign in to submit a campus report.');
      return;
    }

    try {
      setSubmitting(true);
      await submitCampusIssue(
        {
          title,
          description,
          category,
          location,
          imageUrl: imageUri,
        },
        profile
      );

      // Reset form & close modal
      setTitle('');
      setDescription('');
      setLocation('');
      setImageUri(null);
      setCategory('Infrastructure');
      setIsModalVisible(false);

      Alert.alert('Report Submitted! 🚀', 'Your campus issue has been logged for maintenance tracking.');
    } catch (err) {
      console.warn('Failed to submit campus issue:', err);
      Alert.alert('Submission Error', 'Could not submit issue. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleUpvote = async (issue: CampusFixIssue) => {
    if (!user) return;
    const hasUpvoted = (issue.upvotedBy || []).includes(user.uid);
    try {
      await toggleIssueUpvote(issue.id, user.uid, hasUpvoted);
    } catch (err) {
      console.warn('Failed to upvote:', err);
    }
  };

  const handleDeleteIssue = (issueId: string) => {
    Alert.alert(
      'Delete Report',
      'Are you sure you want to remove this campus issue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCampusIssue(issueId);
            } catch (err) {
              Alert.alert('Error', 'Unable to delete report.');
            }
          },
        },
      ]
    );
  };

  const handleToggleStatus = async (issue: CampusFixIssue) => {
    // Only creator can update
    const nextStatus: Record<CampusFixStatus, CampusFixStatus> = {
      Submitted: 'In Progress',
      'In Progress': 'Resolved',
      Resolved: 'Submitted',
    };
    try {
      await updateIssueStatus(issue.id, nextStatus[issue.status]);
    } catch (err) {
      Alert.alert('Error', 'Unable to change status.');
    }
  };

  const displayedIssues = issues.filter((item) => {
    if (activeTab === 'my') {
      return item.userId === user?.uid;
    }
    return true;
  });

  const getStatusVariant = (status: CampusFixStatus) => {
    switch (status) {
      case 'Resolved':
        return 'green';
      case 'In Progress':
        return 'purple';
      case 'Submitted':
      default:
        return 'orange';
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="CampusFix"
        subtitle="Report & track campus problems"
        rightAction={
          <Pressable
            style={styles.newReportButton}
            onPress={() => setIsModalVisible(true)}
            hitSlop={10}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.newReportText}>Report</Text>
          </Pressable>
        }
      />

      {/* Segmented Tab: All vs My Reports */}
      <View style={styles.tabContainer}>
        <Pressable
          style={[styles.segmentBtn, activeTab === 'all' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.segmentText, activeTab === 'all' && styles.segmentTextActive]}>
            Campus Feed ({issues.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.segmentBtn, activeTab === 'my' && styles.segmentBtnActive]}
          onPress={() => setActiveTab('my')}
        >
          <Text style={[styles.segmentText, activeTab === 'my' && styles.segmentTextActive]}>
            My Reports ({issues.filter((i) => i.userId === user?.uid).length})
          </Text>
        </Pressable>
      </View>

      {/* Category Filter Horizontal Scroll */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          <Pressable
            style={[
              styles.catChip,
              selectedCategory === 'All' && styles.catChipActive,
            ]}
            onPress={() => setSelectedCategory('All')}
          >
            <Text
              style={[
                styles.catChipText,
                selectedCategory === 'All' && styles.catChipTextActive,
              ]}
            >
              All
            </Text>
          </Pressable>

          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.catChip,
                selectedCategory === cat && styles.catChipActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Ionicons
                name={CATEGORY_ICONS[cat]}
                size={14}
                color={selectedCategory === cat ? '#FFFFFF' : BrandColors.primary}
                style={{ marginRight: 4 }}
              />
              <Text
                style={[
                  styles.catChipText,
                  selectedCategory === cat && styles.catChipTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Issues Feed */}
      {loading ? (
        <View style={styles.loadingWrapper}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Fetching campus issues...</Text>
        </View>
      ) : (
        <FlatList
          data={displayedIssues}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title={activeTab === 'my' ? 'No reports yet' : 'Campus looks clean & fixed!'}
              description={
                activeTab === 'my'
                  ? 'You have not reported any issues yet. Notice something broken? Submit a report!'
                  : 'No issues found in this category. You can be the first to report one.'
              }
              mascotPose="happy"
              action={
                <Button
                  title="Report an Issue"
                  onPress={() => setIsModalVisible(true)}
                  size="sm"
                  variant="primary"
                />
              }
            />
          }
          renderItem={({ item }) => {
            const isAuthor = item.userId === user?.uid;
            const hasUpvoted = (item.upvotedBy || []).includes(user?.uid || '');

            return (
              <View style={styles.issueCard}>
                <View style={styles.cardTopRow}>
                  <Badge
                    label={item.category}
                    size="sm"
                    variant="purple"
                    icon={
                      <Ionicons
                        name={CATEGORY_ICONS[item.category] || 'help-circle-outline'}
                        size={12}
                        color={BrandColors.primaryDark}
                      />
                    }
                  />
                  <Pressable
                    onPress={() => isAuthor && handleToggleStatus(item)}
                    disabled={!isAuthor}
                  >
                    <Badge
                      label={item.status}
                      size="sm"
                      variant={getStatusVariant(item.status)}
                    />
                  </Pressable>
                </View>

                <Text style={styles.issueTitle}>{item.title}</Text>
                <Text style={styles.issueDesc}>{item.description}</Text>

                {/* Location pin */}
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={15} color={BrandColors.textSecondary} />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {item.location}
                  </Text>
                </View>

                {/* Optional uploaded image */}
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.issueImage} />
                ) : null}

                {/* Card Footer Actions */}
                <View style={styles.cardFooter}>
                  <View style={styles.authorRow}>
                    <Ionicons name="person-circle-outline" size={18} color={BrandColors.primary} />
                    <Text style={styles.authorText}>
                      {isAuthor ? 'You' : item.userName}
                    </Text>
                  </View>

                  <View style={styles.actionsRight}>
                    {/* Upvote button */}
                    <Pressable
                      style={[
                        styles.upvoteBtn,
                        hasUpvoted && styles.upvoteBtnActive,
                      ]}
                      onPress={() => handleToggleUpvote(item)}
                      hitSlop={5}
                    >
                      <Ionicons
                        name={hasUpvoted ? 'thumbs-up' : 'thumbs-up-outline'}
                        size={15}
                        color={hasUpvoted ? BrandColors.primary : BrandColors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.upvoteText,
                          hasUpvoted && styles.upvoteTextActive,
                        ]}
                      >
                        {item.upvotes || 0}
                      </Text>
                    </Pressable>

                    {/* Delete if creator */}
                    {isAuthor ? (
                      <Pressable
                        style={styles.deleteBtn}
                        onPress={() => handleDeleteIssue(item.id)}
                        hitSlop={10}
                      >
                        <Ionicons name="trash-outline" size={16} color={BrandColors.danger} />
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            );
          }}
        />
      )}

      {/* New Issue Report Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Report Campus Issue</Text>
              <Text style={styles.modalSubtitle}>Help us fix problems on campus</Text>
            </View>
            <Pressable
              onPress={() => setIsModalVisible(false)}
              style={styles.closeBtn}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={BrandColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.modalBody}
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.categoryPicker}>
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[
                      styles.catChoiceBtn,
                      isSelected && styles.catChoiceBtnActive,
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Ionicons
                      name={CATEGORY_ICONS[cat]}
                      size={18}
                      color={isSelected ? '#FFFFFF' : BrandColors.primary}
                    />
                    <Text
                      style={[
                        styles.catChoiceText,
                        isSelected && styles.catChoiceTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Input
              label="Issue Title"
              placeholder="e.g. Broken projector in Room 402"
              value={title}
              onChangeText={setTitle}
            />

            <Input
              label="Specific Campus Location"
              placeholder="e.g. Block B, 4th Floor, Room 402"
              leftIcon="location-outline"
              value={location}
              onChangeText={setLocation}
            />

            <Input
              label="Detailed Description"
              placeholder="Describe the problem, when it occurred, or any safety hazards..."
              multiline
              numberOfLines={4}
              style={{ height: 90, textAlignVertical: 'top', paddingTop: 10 }}
              value={description}
              onChangeText={setDescription}
            />

            {/* Photo Attachment */}
            <Text style={styles.fieldLabel}>Attach Photo (Optional)</Text>
            {imageUri ? (
              <View style={styles.imagePreviewWrapper}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
                <Pressable
                  style={styles.removeImageBtn}
                  onPress={() => setImageUri(null)}
                >
                  <Ionicons name="close-circle" size={24} color={BrandColors.danger} />
                </Pressable>
              </View>
            ) : (
              <Pressable style={styles.uploadBox} onPress={handlePickImage}>
                <Ionicons name="camera-outline" size={28} color={BrandColors.primary} />
                <Text style={styles.uploadText}>Add a photo from gallery</Text>
              </Pressable>
            )}

            <Button
              title="Submit Campus Report"
              onPress={handleSubmit}
              loading={submitting}
              style={{ marginTop: Spacing.xl, marginBottom: Spacing.xxl }}
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  newReportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: BorderRadius.md,
    gap: 4,
  },
  newReportText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeights.bold,
    fontSize: Typography.fontSizes.sm,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginBottom: Spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  segmentBtnActive: {
    backgroundColor: BrandColors.softLavender,
  },
  segmentText: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  segmentTextActive: {
    color: BrandColors.primaryDark,
    fontWeight: Typography.fontWeights.bold,
  },
  categoriesWrapper: {
    marginBottom: Spacing.sm,
  },
  categoriesScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  catChipActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  catChipText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  loadingWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.md,
  },
  issueCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.card,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  issueTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    marginBottom: 4,
  },
  issueDesc: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: Spacing.sm,
  },
  locationText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    flex: 1,
  },
  issueImage: {
    width: '100%',
    height: 160,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    backgroundColor: BrandColors.softLavender,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: BrandColors.borderLight,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textSecondary,
  },
  actionsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  upvoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    backgroundColor: BrandColors.softLavender,
    gap: 4,
  },
  upvoteBtnActive: {
    backgroundColor: '#E5DCFC',
  },
  upvoteText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textSecondary,
  },
  upvoteTextActive: {
    color: BrandColors.primaryDark,
  },
  deleteBtn: {
    padding: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: BrandColors.border,
    backgroundColor: '#FFFFFF',
  },
  modalTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  modalSubtitle: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  modalBody: {
    flex: 1,
  },
  modalScrollContent: {
    padding: Spacing.lg,
  },
  fieldLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.xs,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.base,
  },
  catChoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BrandColors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    gap: 6,
  },
  catChoiceBtnActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  catChoiceText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  catChoiceTextActive: {
    color: '#FFFFFF',
  },
  uploadBox: {
    height: 90,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: BrandColors.border,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: Spacing.base,
  },
  uploadText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.primary,
    fontWeight: Typography.fontWeights.semiBold,
    marginTop: 4,
  },
  imagePreviewWrapper: {
    position: 'relative',
    marginBottom: Spacing.base,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: BorderRadius.md,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
});
