import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { MamuMascot } from '../../components/MamuMascot';
import { Badge } from '../../components/Badge';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { subscribeToOpportunities } from '../../services/opportunitiesService';
import { Opportunity } from '../../types/opportunities';

export default function DashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [recentOpportunities, setRecentOpportunities] = useState<Opportunity[]>([]);

  // Fetch recent opportunities
  useEffect(() => {
    const unsub = subscribeToOpportunities((opps) => {
      setRecentOpportunities(opps.slice(0, 3));
    });
    return () => unsub();
  }, []);

  const studentName = profile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Friend';

  // Feature cards data
  const featureCards = [
    {
      id: 'campusfix',
      title: 'CampusFix',
      subtitle: 'Report & Track Issues',
      description: 'WiFi down? Broken bench? Report problems and keep your campus top-notch.',
      icon: 'build-outline' as const,
      color: BrandColors.primary,
      bg: BrandColors.softLavender,
      route: '/(tabs)/campusfix' as const,
      badge: 'Active Hub',
    },
    {
      id: 'skillswap',
      title: 'SkillSwap',
      subtitle: 'Peer Learning',
      description: 'Teach React, learn Python. Exchange real skills with fellow campus mates.',
      icon: 'swap-horizontal-outline' as const,
      color: '#D97A26',
      bg: BrandColors.orangeSubtle,
      route: '/(tabs)/skillswap' as const,
      badge: 'Connect',
    },
    {
      id: 'careermate',
      title: 'CareerMate',
      subtitle: 'Placement Assistant',
      description: 'AI placement prep, resume feedback, and technical interview flashcards.',
      icon: 'sparkles-outline' as const,
      color: '#4B3F80',
      bg: '#F3EEFF',
      route: '/(tabs)/careermate' as const,
      badge: 'Prep AI',
    },
    {
      id: 'opportunities',
      title: 'Opportunities',
      subtitle: 'Internships & Events',
      description: 'Hand-picked hackathons, corporate internships, and placement drives.',
      icon: 'briefcase-outline' as const,
      color: '#2E8B62',
      bg: BrandColors.successSubtle,
      route: '/(tabs)/opportunities' as const,
      badge: 'New Drives',
    },
  ];

  const filteredCards = searchQuery.trim()
    ? featureCards.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : featureCards;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.sm, paddingBottom: insets.bottom + Spacing.xxl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <Text style={styles.brandName}>MAMU</Text>
          <View style={styles.mascotSmall}>
            <MamuMascot size={32} pose="happy" />
          </View>
        </View>

        <Pressable
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
          hitSlop={10}
        >
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarLetter}>
              {studentName.charAt(0).toUpperCase()}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Greeting & Welcome Section */}
      <View style={styles.welcomeBanner}>
        <View style={styles.welcomeTextColumn}>
          <View style={styles.taglinePill}>
            <Text style={styles.taglineText}>Mamu hai na!</Text>
          </View>
          <Text style={styles.greetingTitle}>Hey {studentName}! 👋</Text>
          <Text style={styles.greetingSubtitle}>
            What do you want to accomplish on campus today?
          </Text>
        </View>
        <View style={styles.bannerMascot}>
          <MamuMascot size={88} pose="waving" />
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color={BrandColors.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search modules, skills, or opportunities..."
          placeholderTextColor={BrandColors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={10}>
            <Ionicons name="close-circle" size={18} color={BrandColors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Section: Campus Modules */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Campus Modules</Text>
        <Text style={styles.sectionCount}>4 Available</Text>
      </View>

      <View style={styles.cardsGrid}>
        {filteredCards.map((card) => (
          <Pressable
            key={card.id}
            style={({ pressed }) => [
              styles.moduleCard,
              pressed && styles.cardPressed,
            ]}
            onPress={() => router.push(card.route)}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconCircle, { backgroundColor: card.bg }]}>
                <Ionicons name={card.icon} size={24} color={card.color} />
              </View>
              <Badge
                label={card.badge}
                variant={
                  card.id === 'skillswap'
                    ? 'orange'
                    : card.id === 'opportunities'
                    ? 'green'
                    : 'purple'
                }
                size="sm"
              />
            </View>

            <Text style={styles.cardTitle}>{card.title}</Text>
            <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>
              {card.description}
            </Text>

            <View style={styles.cardFooter}>
              <Text style={[styles.cardActionText, { color: card.color }]}>Open</Text>
              <Ionicons name="arrow-forward" size={15} color={card.color} />
            </View>
          </Pressable>
        ))}
      </View>

      {/* Section: Recently Added Opportunities */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Featured Opportunities</Text>
          <Text style={styles.sectionSub}>Internships, hackathons & drives</Text>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/opportunities')}
          hitSlop={10}
        >
          <Text style={styles.seeAllText}>See All →</Text>
        </Pressable>
      </View>

      <View style={styles.opportunitiesList}>
        {recentOpportunities.map((opp) => (
          <Pressable
            key={opp.id}
            style={({ pressed }) => [
              styles.oppCard,
              pressed && styles.cardPressed,
            ]}
            onPress={() => router.push('/(tabs)/opportunities')}
          >
            <View style={styles.oppHeader}>
              <View style={styles.oppOrgRow}>
                <View style={styles.oppOrgIcon}>
                  <Ionicons name="business-outline" size={16} color={BrandColors.primary} />
                </View>
                <Text style={styles.oppOrg} numberOfLines={1}>
                  {opp.organization}
                </Text>
              </View>
              <Badge
                label={opp.category}
                size="sm"
                variant={
                  opp.category === 'Internships'
                    ? 'purple'
                    : opp.category === 'Hackathons'
                    ? 'orange'
                    : 'green'
                }
              />
            </View>

            <Text style={styles.oppTitle}>{opp.title}</Text>

            <View style={styles.oppMetaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={13} color={BrandColors.textSecondary} />
                <Text style={styles.metaText}>{opp.deadline}</Text>
              </View>
              {opp.isStipendOrPrize ? (
                <View style={styles.metaItem}>
                  <Ionicons name="trophy-outline" size={13} color="#D97A26" />
                  <Text style={[styles.metaText, { color: '#D97A26', fontWeight: '600' }]}>
                    {opp.isStipendOrPrize}
                  </Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        ))}
      </View>

      {/* Campus Quick Tip Footer */}
      <View style={styles.tipCard}>
        <Ionicons name="bulb-outline" size={22} color={BrandColors.primary} />
        <View style={styles.tipTextContainer}>
          <Text style={styles.tipTitle}>Campus Pro-Tip</Text>
          <Text style={styles.tipBody}>
            Facing WiFi connectivity issues in block C? Lodge a quick CampusFix report so the admin team can resolve it!
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 26,
    fontWeight: Typography.fontWeights.black,
    letterSpacing: 3,
    color: BrandColors.primaryDark,
  },
  mascotSmall: {
    marginLeft: Spacing.xs,
  },
  profileButton: {
    padding: 2,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.softLavender,
    borderWidth: 1.5,
    borderColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  avatarLetter: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  welcomeBanner: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  welcomeTextColumn: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  taglinePill: {
    backgroundColor: BrandColors.softLavender,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
    marginBottom: Spacing.xs,
  },
  taglineText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  greetingTitle: {
    fontSize: Typography.fontSizes.xl,
    fontWeight: Typography.fontWeights.extraBold,
    color: BrandColors.textPrimary,
  },
  greetingSubtitle: {
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  bannerMascot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.base,
    height: 48,
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginBottom: Spacing.lg,
    ...Shadows.subtle,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: BrandColors.textPrimary,
    fontSize: Typography.fontSizes.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSizes.lg,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  sectionSub: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  sectionCount: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  seeAllText: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  moduleCard: {
    width: '47.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: BrandColors.border,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  cardSubtitle: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  cardDesc: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 6,
    lineHeight: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: Spacing.md,
    gap: 4,
  },
  cardActionText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
  },
  opportunitiesList: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  oppCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.subtle,
  },
  oppHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  oppOrgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  oppOrgIcon: {
    marginRight: 6,
  },
  oppOrg: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  oppTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  oppMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: BrandColors.softLavender,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: '#E2D5FC',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  tipTextContainer: {
    flex: 1,
  },
  tipTitle: {
    fontSize: Typography.fontSizes.sm,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
    marginBottom: 2,
  },
  tipBody: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textPrimary,
    lineHeight: 18,
  },
});
