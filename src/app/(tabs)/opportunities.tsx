import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { EmptyState } from '../../components/EmptyState';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import {
  subscribeToOpportunities,
  addOpportunity,
  seedOpportunitiesIfEmpty,
} from '../../services/opportunitiesService';
import { Opportunity, OpportunityCategory } from '../../types/opportunities';

const CATEGORIES: OpportunityCategory[] = [
  'All',
  'Internships',
  'Hackathons',
  'Workshops',
  'Technical Events',
  'Competitions',
  'Placement Drives',
];

const CATEGORY_COLORS: Record<string, 'purple' | 'orange' | 'green' | 'blue' | 'neutral'> = {
  Internships: 'purple',
  Hackathons: 'orange',
  Workshops: 'blue',
  'Technical Events': 'neutral',
  Competitions: 'orange',
  'Placement Drives': 'green',
};

export default function OpportunitiesScreen() {
  const insets = useSafeAreaInsets();

  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<OpportunityCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // Add Opportunity Modal (Admin-friendly)
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<Exclude<OpportunityCategory, 'All'>>('Internships');
  const [newEligibility, setNewEligibility] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newStipend, setNewStipend] = useState('');

  useEffect(() => {
    setLoading(true);
    // Ensure initial sample opportunities exist in Firestore
    seedOpportunitiesIfEmpty();

    const unsub = subscribeToOpportunities((data) => {
      setOpportunities(data);
      setLoading(false);
    }, selectedCategory);

    return () => unsub();
  }, [selectedCategory]);

  const handleOpenLink = async (url: string) => {
    try {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `https://${url}`;
      }
      await WebBrowser.openBrowserAsync(url);
    } catch (e) {
      // Fallback
      Linking.openURL(url).catch(() => {
        Alert.alert('Link Error', 'Unable to open application link.');
      });
    }
  };

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateOpportunity = async () => {
    if (!newTitle.trim() || !newOrg.trim() || !newLink.trim()) {
      Alert.alert('Incomplete Fields', 'Please specify Title, Organization, and Application link.');
      return;
    }

    try {
      setSubmitting(true);
      await addOpportunity({
        title: newTitle.trim(),
        organization: newOrg.trim(),
        description: newDesc.trim() || 'Exciting opportunity for campus students.',
        category: newCategory,
        eligibility: newEligibility.trim() || 'All students eligible',
        deadline: newDeadline.trim() || 'Open Deadline',
        applicationLink: newLink.trim(),
        isStipendOrPrize: newStipend.trim() || undefined,
        tags: [newCategory, 'Campus'],
      });

      // Clear & Close
      setNewTitle('');
      setNewOrg('');
      setNewDesc('');
      setNewEligibility('');
      setNewDeadline('');
      setNewLink('');
      setNewStipend('');
      setModalVisible(false);

      Alert.alert('Opportunity Added 🎉', 'Your campus opportunity is now live.');
    } catch (err) {
      Alert.alert('Error', 'Unable to add opportunity.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter list
  const filteredList = opportunities.filter((item) => {
    if (showBookmarksOnly && !bookmarkedIds.includes(item.id)) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.organization.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="Opportunities"
        subtitle="Internships, hackathons & placement drives"
        rightAction={
          <View style={styles.headerActions}>
            <Pressable
              style={[
                styles.iconBtn,
                showBookmarksOnly && styles.iconBtnActive,
              ]}
              onPress={() => setShowBookmarksOnly(!showBookmarksOnly)}
              hitSlop={8}
            >
              <Ionicons
                name={showBookmarksOnly ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={showBookmarksOnly ? BrandColors.primaryDark : BrandColors.textSecondary}
              />
            </Pressable>

            <Pressable
              style={styles.addBtn}
              onPress={() => setModalVisible(true)}
              hitSlop={8}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        }
      />

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={BrandColors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search internships, companies, hackathons..."
          placeholderTextColor={BrandColors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={5}>
            <Ionicons name="close-circle" size={18} color={BrandColors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Category Pills */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                style={[
                  styles.catChip,
                  isSelected && styles.catChipActive,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.catChipText,
                    isSelected && styles.catChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Opportunities Feed */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Fetching opportunities...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title={showBookmarksOnly ? 'No saved opportunities' : 'No opportunities found'}
              description={
                showBookmarksOnly
                  ? 'Tap the bookmark icon on any opportunity card to save it here for fast tracking.'
                  : 'Try selecting another category or clear the search query.'
              }
              mascotPose="thinking"
              action={
                showBookmarksOnly ? (
                  <Button
                    title="View All Opportunities"
                    onPress={() => setShowBookmarksOnly(false)}
                    size="sm"
                  />
                ) : undefined
              }
            />
          }
          renderItem={({ item }) => {
            const isSaved = bookmarkedIds.includes(item.id);

            return (
              <View style={styles.card}>
                {/* Header: Organization & Category */}
                <View style={styles.cardHeader}>
                  <View style={styles.orgRow}>
                    <View style={styles.orgBadge}>
                      <Ionicons name="business" size={14} color={BrandColors.primary} />
                    </View>
                    <Text style={styles.orgName} numberOfLines={1}>
                      {item.organization}
                    </Text>
                  </View>

                  <View style={styles.headerRight}>
                    <Badge
                      label={item.category}
                      size="sm"
                      variant={CATEGORY_COLORS[item.category] || 'purple'}
                    />
                    <Pressable
                      onPress={() => toggleBookmark(item.id)}
                      hitSlop={10}
                      style={styles.bookmarkBtn}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={19}
                        color={isSaved ? BrandColors.primary : BrandColors.textSecondary}
                      />
                    </Pressable>
                  </View>
                </View>

                {/* Title */}
                <Text style={styles.cardTitle}>{item.title}</Text>

                {/* Description */}
                <Text style={styles.cardDesc} numberOfLines={3}>
                  {item.description}
                </Text>

                {/* Eligibility & Stipend Chips */}
                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Ionicons name="people-outline" size={14} color={BrandColors.textSecondary} />
                    <Text style={styles.detailText} numberOfLines={1}>
                      {item.eligibility}
                    </Text>
                  </View>

                  {item.isStipendOrPrize ? (
                    <View style={styles.detailItem}>
                      <Ionicons name="cash-outline" size={14} color="#D97A26" />
                      <Text style={[styles.detailText, { color: '#D97A26', fontWeight: '700' }]}>
                        {item.isStipendOrPrize}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Footer: Deadline & Apply Button */}
                <View style={styles.cardFooter}>
                  <View style={styles.deadlineCol}>
                    <Text style={styles.deadlineLabel}>DEADLINE</Text>
                    <View style={styles.deadlineRow}>
                      <Ionicons name="calendar-outline" size={13} color={BrandColors.textSecondary} />
                      <Text style={styles.deadlineValue}>{item.deadline}</Text>
                    </View>
                  </View>

                  <Button
                    title="Apply Now"
                    onPress={() => handleOpenLink(item.applicationLink)}
                    size="sm"
                    variant="primary"
                    icon={<Ionicons name="open-outline" size={14} color="#FFFFFF" />}
                  />
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Add Opportunity Modal (Admin & Student Lead Friendly) */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Add Campus Opportunity</Text>
              <Text style={styles.modalSubtitle}>Share internships, hackathons or contests</Text>
            </View>
            <Pressable
              onPress={() => setModalVisible(false)}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={BrandColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Input
              label="Opportunity Title *"
              placeholder="e.g. Google Summer of Code 2026"
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Input
              label="Organization / Company *"
              placeholder="e.g. Google, Microsoft, IEEE"
              value={newOrg}
              onChangeText={setNewOrg}
            />

            {/* Category selection */}
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.modalCatRow}>
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.modalCatChip,
                    newCategory === c && styles.modalCatChipActive,
                  ]}
                  onPress={() => setNewCategory(c as any)}
                >
                  <Text
                    style={[
                      styles.modalCatChipText,
                      newCategory === c && styles.modalCatChipTextActive,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Input
              label="Eligibility Criteria"
              placeholder="e.g. 3rd & 4th year CSE / ECE"
              value={newEligibility}
              onChangeText={setNewEligibility}
            />

            <Input
              label="Deadline Date"
              placeholder="e.g. 30 June 2026"
              value={newDeadline}
              onChangeText={setNewDeadline}
            />

            <Input
              label="Stipend / Prize Pool (Optional)"
              placeholder="e.g. ₹40,000 / month or ₹1,00,000 Prize"
              value={newStipend}
              onChangeText={setNewStipend}
            />

            <Input
              label="Official Application URL *"
              placeholder="https://..."
              keyboardType="url"
              autoCapitalize="none"
              value={newLink}
              onChangeText={setNewLink}
            />

            <Input
              label="Brief Description"
              placeholder="Summarize key details about this opportunity..."
              multiline
              numberOfLines={3}
              style={{ height: 75, textAlignVertical: 'top', paddingTop: 8 }}
              value={newDesc}
              onChangeText={setNewDesc}
            />

            <Button
              title="Publish Opportunity"
              onPress={handleCreateOpportunity}
              loading={submitting}
              style={{ marginTop: Spacing.md, marginBottom: Spacing.xxl }}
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BrandColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: {
    backgroundColor: BrandColors.softLavender,
    borderColor: '#D4C4FC',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    height: 44,
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginBottom: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textPrimary,
  },
  categoriesWrapper: {
    marginBottom: Spacing.sm,
  },
  categoriesScroll: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
  },
  catChip: {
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: Spacing.sm,
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.md,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  orgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  orgBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: BrandColors.softLavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  orgName: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bookmarkBtn: {
    padding: 2,
  },
  cardTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  detailsRow: {
    gap: 4,
    marginBottom: Spacing.sm,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: BrandColors.borderLight,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.xs,
  },
  deadlineCol: {},
  deadlineLabel: {
    fontSize: 9,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textMuted,
    letterSpacing: 0.5,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  deadlineValue: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: BrandColors.border,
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
  modalBody: {
    flex: 1,
    padding: Spacing.lg,
  },
  fieldLabel: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  modalCatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: Spacing.base,
  },
  modalCatChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: BrandColors.border,
  },
  modalCatChipActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  modalCatChipText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  modalCatChipTextActive: {
    color: '#FFFFFF',
  },
});
