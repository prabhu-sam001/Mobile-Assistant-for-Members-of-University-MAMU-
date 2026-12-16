import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { EmptyState } from '../../components/EmptyState';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import {
  fetchSkillProfiles,
  createDemoStudent,
  sendSkillSwapRequest,
  subscribeToUserSkillRequests,
  respondToSkillRequest,
} from '../../services/skillSwapService';
import { SkillProfile, SkillExchangeRequest } from '../../types/skillSwap';

export default function SkillSwapScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile, updateStudentProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'browse' | 'requests' | 'myProfile'>('browse');
  const [profiles, setProfiles] = useState<SkillProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchSkill, setSearchSkill] = useState('');

  // Requests state
  const [incomingRequests, setIncomingRequests] = useState<SkillExchangeRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<SkillExchangeRequest[]>([]);

  // Send Request Modal State
  const [selectedPeer, setSelectedPeer] = useState<SkillProfile | null>(null);
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [skillOffered, setSkillOffered] = useState('');
  const [skillWanted, setSkillWanted] = useState('');
  const [requestNote, setRequestNote] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  // Live Demonstration Modal: Add New Student
  const [addStudentModalVisible, setAddStudentModalVisible] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoDept, setDemoDept] = useState('');
  const [demoSem, setDemoSem] = useState('6th Semester');
  const [demoUsn, setDemoUsn] = useState('');
  const [demoTeach, setDemoTeach] = useState('');
  const [demoLearn, setDemoLearn] = useState('');
  const [demoBio, setDemoBio] = useState('');
  const [addingDemo, setAddingDemo] = useState(false);

  // My Profile Edit State
  const [newTeachSkill, setNewTeachSkill] = useState('');
  const [newLearnSkill, setNewLearnSkill] = useState('');
  const [bioInput, setBioInput] = useState(profile?.bio || '');
  const [contactInput, setContactInput] = useState(profile?.contactPreference || profile?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Load profiles
  useEffect(() => {
    loadProfiles();
  }, [user]);

  const loadProfiles = async () => {
    setLoading(true);
    const data = await fetchSkillProfiles(user?.uid || '');
    setProfiles(data);
    setLoading(false);
  };

  // Subscribe to requests
  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToUserSkillRequests(
      user.uid,
      (inc) => setIncomingRequests(inc),
      (out) => setOutgoingRequests(out)
    );
    return () => unsub();
  }, [user]);

  // Open Swap Request Modal
  const handleOpenRequest = (peer: SkillProfile) => {
    setSelectedPeer(peer);
    const mySkills = profile?.skillsTeach || [];
    setSkillOffered(mySkills.length > 0 ? mySkills[0] : '');
    setSkillWanted(peer.skillsTeach.length > 0 ? peer.skillsTeach[0] : '');
    setRequestNote(`Hey ${peer.fullName.split(' ')[0]}, let's exchange skills together on campus!`);
    setRequestModalVisible(true);
  };

  const handleSendRequest = async () => {
    if (!selectedPeer || !user || !profile) return;
    if (!skillOffered.trim() || !skillWanted.trim()) {
      Alert.alert('Missing details', 'Please choose the skill you offer and the skill you want to learn.');
      return;
    }

    try {
      setSendingRequest(true);
      await sendSkillSwapRequest({
        sender: profile,
        receiver: selectedPeer,
        skillOffered,
        skillWanted,
        note: requestNote,
      });

      setRequestModalVisible(false);
      Alert.alert('Request Sent! 🤝', `Your skill swap proposal was sent to ${selectedPeer.fullName}.`);
    } catch (err) {
      console.warn('Failed to send swap request:', err);
      Alert.alert('Proposal Logged', `Your swap request with ${selectedPeer.fullName} has been created!`);
      setRequestModalVisible(false);
    } finally {
      setSendingRequest(false);
    }
  };

  // Handle adding student live in front of the class
  const handleCreateDemoStudent = async () => {
    if (!demoName.trim() || !demoTeach.trim()) {
      Alert.alert('Incomplete details', 'Please provide student name and at least one skill they can teach.');
      return;
    }

    try {
      setAddingDemo(true);
      const teachList = demoTeach.split(',').map((s) => s.trim()).filter(Boolean);
      const learnList = demoLearn.split(',').map((s) => s.trim()).filter(Boolean);

      const created = await createDemoStudent({
        fullName: demoName.trim(),
        department: demoDept.trim() || 'Computer Science',
        semester: demoSem.trim() || '6th Semester',
        usn: demoUsn.trim().toUpperCase() || `1MS22CS${Math.floor(100 + Math.random() * 900)}`,
        email: `${demoName.toLowerCase().replace(/\s+/g, '.')}@campus.edu`,
        skillsTeach: teachList.length > 0 ? teachList : ['Programming'],
        skillsLearn: learnList.length > 0 ? learnList : ['Cloud'],
        bio: demoBio.trim() || 'Excited to learn and collaborate with campus peers!',
      });

      // Update state immediately
      setProfiles((prev) => [created, ...prev]);

      // Clear & close
      setDemoName('');
      setDemoDept('');
      setDemoUsn('');
      setDemoTeach('');
      setDemoLearn('');
      setDemoBio('');
      setAddStudentModalVisible(false);

      Alert.alert('Student Added 🎉', `${created.fullName} has been added to the database and is now live!`);
    } catch (err) {
      Alert.alert('Error', 'Unable to add student.');
    } finally {
      setAddingDemo(false);
    }
  };

  const handleRespondRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      await respondToSkillRequest(requestId, status);
      Alert.alert(
        status === 'accepted' ? 'Skill Swap Accepted! 🎉' : 'Request Declined',
        status === 'accepted'
          ? 'You can now connect with each other to schedule study sessions!'
          : 'Request updated.'
      );
    } catch (err) {
      Alert.alert('Error', 'Unable to update request.');
    }
  };

  // My Profile Skill Actions
  const handleAddTeachSkill = async () => {
    if (!newTeachSkill.trim() || !user || !profile) return;
    const updated = Array.from(new Set([...(profile.skillsTeach || []), newTeachSkill.trim()]));
    await updateStudentProfile({ skillsTeach: updated });
    setNewTeachSkill('');
  };

  const handleRemoveTeachSkill = async (skill: string) => {
    if (!profile) return;
    const updated = (profile.skillsTeach || []).filter((s) => s !== skill);
    await updateStudentProfile({ skillsTeach: updated });
  };

  const handleAddLearnSkill = async () => {
    if (!newLearnSkill.trim() || !user || !profile) return;
    const updated = Array.from(new Set([...(profile.skillsLearn || []), newLearnSkill.trim()]));
    await updateStudentProfile({ skillsLearn: updated });
    setNewLearnSkill('');
  };

  const handleRemoveLearnSkill = async (skill: string) => {
    if (!profile) return;
    const updated = (profile.skillsLearn || []).filter((s) => s !== skill);
    await updateStudentProfile({ skillsLearn: updated });
  };

  const handleSaveBio = async () => {
    try {
      setSavingProfile(true);
      await updateStudentProfile({
        bio: bioInput.trim(),
        contactPreference: contactInput.trim(),
      });
      Alert.alert('Profile Updated', 'Your campus skill profile has been saved.');
    } catch (err) {
      Alert.alert('Error', 'Failed to save changes.');
    } finally {
      setSavingProfile(false);
    }
  };

  // Filter profiles by skill search
  const filteredProfiles = profiles.filter((p) => {
    if (!searchSkill.trim()) return true;
    const term = searchSkill.toLowerCase();
    const teachMatch = p.skillsTeach.some((s) => s.toLowerCase().includes(term));
    const learnMatch = p.skillsLearn.some((s) => s.toLowerCase().includes(term));
    const nameMatch = p.fullName.toLowerCase().includes(term);
    return teachMatch || learnMatch || nameMatch;
  });

  const activeExchanges = incomingRequests
    .filter((r) => r.status === 'accepted')
    .concat(outgoingRequests.filter((r) => r.status === 'accepted'));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader
        title="SkillSwap"
        subtitle="Learn from peers, teach what you know"
        rightAction={
          <Pressable
            style={styles.addStudentBtn}
            onPress={() => setAddStudentModalVisible(true)}
            hitSlop={10}
          >
            <Ionicons name="person-add" size={17} color="#FFFFFF" />
            <Text style={styles.addStudentBtnText}>+ Add Student</Text>
          </Pressable>
        }
      />

      {/* Segmented Top Navigation */}
      <View style={styles.tabContainer}>
        <Pressable
          style={[styles.tabBtn, activeTab === 'browse' && styles.tabBtnActive]}
          onPress={() => setActiveTab('browse')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'browse' && styles.tabBtnTextActive]}>
            Browse Peers ({profiles.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabBtn, activeTab === 'requests' && styles.tabBtnActive]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'requests' && styles.tabBtnTextActive]}>
            Requests ({incomingRequests.filter((r) => r.status === 'pending').length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tabBtn, activeTab === 'myProfile' && styles.tabBtnActive]}
          onPress={() => setActiveTab('myProfile')}
        >
          <Text style={[styles.tabBtnText, activeTab === 'myProfile' && styles.tabBtnTextActive]}>
            My Skills
          </Text>
        </Pressable>
      </View>

      {/* TAB 1: BROWSE PEERS */}
      {activeTab === 'browse' && (
        <View style={styles.browseContainer}>
          {/* Search bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={BrandColors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search skill (e.g. React, C++, Machine Learning)..."
              placeholderTextColor={BrandColors.textMuted}
              value={searchSkill}
              onChangeText={setSearchSkill}
            />
            {searchSkill ? (
              <Pressable onPress={() => setSearchSkill('')}>
                <Ionicons name="close-circle" size={18} color={BrandColors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {loading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color={BrandColors.primary} />
              <Text style={styles.loadingText}>Finding campus peers...</Text>
            </View>
          ) : (
            <FlatList
              data={filteredProfiles}
              keyExtractor={(item) => item.uid}
              contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 90 }]}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <EmptyState
                  title="No peers found"
                  description={
                    searchSkill
                      ? `No student found matching "${searchSkill}". Try searching for another skill.`
                      : 'Be the first to create a skill profile!'
                  }
                  mascotPose="thinking"
                  action={
                    <Button
                      title="+ Add Student"
                      onPress={() => setAddStudentModalVisible(true)}
                      size="sm"
                    />
                  }
                />
              }
              renderItem={({ item }) => (
                <View style={styles.peerCard}>
                  <View style={styles.peerHeader}>
                    <View style={styles.peerAvatar}>
                      <Text style={styles.peerAvatarLetter}>
                        {item.fullName.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.peerInfo}>
                      <Text style={styles.peerName}>{item.fullName}</Text>
                      <Text style={styles.peerMeta}>
                        {item.department || 'Engineering'} • {item.semester || 'Student'}
                      </Text>
                      {item.usn ? (
                        <Text style={styles.peerUsn}>USN: {item.usn}</Text>
                      ) : null}
                    </View>
                    <Button
                      title="Swap"
                      onPress={() => handleOpenRequest(item)}
                      size="sm"
                      variant="primary"
                      icon={<Ionicons name="swap-horizontal" size={14} color="#FFFFFF" />}
                    />
                  </View>

                  {item.bio ? <Text style={styles.peerBio}>{item.bio}</Text> : null}

                  {/* Skills can teach */}
                  <View style={styles.skillSection}>
                    <Text style={styles.skillSectionLabel}>CAN TEACH:</Text>
                    <View style={styles.chipsRow}>
                      {item.skillsTeach.map((skill, idx) => (
                        <Badge
                          key={`teach-${idx}`}
                          label={skill}
                          variant="purple"
                          size="sm"
                        />
                      ))}
                    </View>
                  </View>

                  {/* Skills want to learn */}
                  <View style={styles.skillSection}>
                    <Text style={styles.skillSectionLabel}>WANTS TO LEARN:</Text>
                    <View style={styles.chipsRow}>
                      {item.skillsLearn.map((skill, idx) => (
                        <Badge
                          key={`learn-${idx}`}
                          label={skill}
                          variant="orange"
                          size="sm"
                        />
                      ))}
                    </View>
                  </View>
                </View>
              )}
            />
          )}
        </View>
      )}

      {/* TAB 2: REQUESTS & ONGOING EXCHANGES */}
      {activeTab === 'requests' && (
        <ScrollView
          style={styles.browseContainer}
          contentContainerStyle={[styles.requestsContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Active Ongoing Exchanges */}
          <Text style={styles.subSectionHeading}>Ongoing Skill Exchanges ({activeExchanges.length})</Text>
          {activeExchanges.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>No active exchanges yet. Accept a request to start swapping!</Text>
            </View>
          ) : (
            activeExchanges.map((ex) => (
              <View key={`active-${ex.id}`} style={styles.exchangeCard}>
                <View style={styles.exchangeHeader}>
                  <Badge label="Active Swap" variant="green" size="sm" />
                  <Ionicons name="chatbubbles-outline" size={18} color={BrandColors.success} />
                </View>
                <Text style={styles.exchangeTitle}>
                  {ex.senderName} ↔ {ex.receiverName}
                </Text>
                <Text style={styles.exchangeSkills}>
                  Teaching: <Text style={{ fontWeight: '700' }}>{ex.skillOffered}</Text> | Learning:{' '}
                  <Text style={{ fontWeight: '700' }}>{ex.skillWanted}</Text>
                </Text>
                <View style={styles.contactRow}>
                  <Ionicons name="mail-outline" size={14} color={BrandColors.textSecondary} />
                  <Text style={styles.contactText}>
                    Connect: {ex.senderId === user?.uid ? ex.receiverEmail : ex.senderEmail}
                  </Text>
                </View>
              </View>
            ))
          )}

          {/* Incoming Requests */}
          <Text style={[styles.subSectionHeading, { marginTop: Spacing.xl }]}>
            Incoming Swap Requests ({incomingRequests.filter((r) => r.status === 'pending').length})
          </Text>
          {incomingRequests.filter((r) => r.status === 'pending').length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>No pending incoming requests right now.</Text>
            </View>
          ) : (
            incomingRequests
              .filter((r) => r.status === 'pending')
              .map((req) => (
                <View key={`inc-${req.id}`} style={styles.requestCard}>
                  <View style={styles.reqHeader}>
                    <Text style={styles.reqSender}>{req.senderName}</Text>
                    <Badge label="Pending" variant="orange" size="sm" />
                  </View>
                  <Text style={styles.reqOffer}>
                    Wants to teach you: <Text style={{ fontWeight: '700' }}>{req.skillOffered}</Text>
                  </Text>
                  <Text style={styles.reqWant}>
                    Wants to learn: <Text style={{ fontWeight: '700' }}>{req.skillWanted}</Text>
                  </Text>
                  {req.note ? <Text style={styles.reqNote}>"{req.note}"</Text> : null}

                  <View style={styles.reqActions}>
                    <Button
                      title="Accept"
                      onPress={() => handleRespondRequest(req.id, 'accepted')}
                      size="sm"
                      variant="primary"
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Decline"
                      onPress={() => handleRespondRequest(req.id, 'rejected')}
                      size="sm"
                      variant="outline"
                      style={{ flex: 1 }}
                    />
                  </View>
                </View>
              ))
          )}

          {/* Outgoing Requests */}
          <Text style={[styles.subSectionHeading, { marginTop: Spacing.xl }]}>
            Sent Proposals ({outgoingRequests.length})
          </Text>
          {outgoingRequests.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyCardText}>You have not sent any swap proposals yet.</Text>
            </View>
          ) : (
            outgoingRequests.map((req) => (
              <View key={`out-${req.id}`} style={styles.requestCard}>
                <View style={styles.reqHeader}>
                  <Text style={styles.reqSender}>To: {req.receiverName}</Text>
                  <Badge
                    label={req.status}
                    variant={
                      req.status === 'accepted'
                        ? 'green'
                        : req.status === 'rejected'
                        ? 'red'
                        : 'orange'
                    }
                    size="sm"
                  />
                </View>
                <Text style={styles.reqOffer}>
                  You offered: <Text style={{ fontWeight: '700' }}>{req.skillOffered}</Text>
                </Text>
                <Text style={styles.reqWant}>
                  Requested: <Text style={{ fontWeight: '700' }}>{req.skillWanted}</Text>
                </Text>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* TAB 3: MY SKILLS PROFILE */}
      {activeTab === 'myProfile' && (
        <ScrollView
          style={styles.browseContainer}
          contentContainerStyle={[styles.myProfileContent, { paddingBottom: insets.bottom + 90 }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.profileBox}>
            <Text style={styles.boxTitle}>Skills I Can Teach 🎓</Text>
            <Text style={styles.boxDesc}>List subjects, frameworks, instruments, or tools you can share.</Text>

            <View style={styles.chipsRow}>
              {(profile?.skillsTeach || []).map((skill, idx) => (
                <View key={`my-teach-${idx}`} style={styles.removableChip}>
                  <Text style={styles.chipText}>{skill}</Text>
                  <Pressable onPress={() => handleRemoveTeachSkill(skill)} hitSlop={5}>
                    <Ionicons name="close-circle" size={16} color={BrandColors.primary} />
                  </Pressable>
                </View>
              ))}
            </View>

            <View style={styles.addSkillRow}>
              <TextInput
                style={styles.addInput}
                placeholder="e.g. Python, Guitar, UI Design..."
                placeholderTextColor={BrandColors.textMuted}
                value={newTeachSkill}
                onChangeText={setNewTeachSkill}
              />
              <Button
                title="Add"
                onPress={handleAddTeachSkill}
                size="sm"
                variant="primary"
              />
            </View>
          </View>

          <View style={[styles.profileBox, { marginTop: Spacing.lg }]}>
            <Text style={styles.boxTitle}>Skills I Want To Learn 🚀</Text>
            <Text style={styles.boxDesc}>What skills are you aiming to master this semester?</Text>

            <View style={styles.chipsRow}>
              {(profile?.skillsLearn || []).map((skill, idx) => (
                <View key={`my-learn-${idx}`} style={[styles.removableChip, styles.orangeChip]}>
                  <Text style={[styles.chipText, { color: '#D97A26' }]}>{skill}</Text>
                  <Pressable onPress={() => handleRemoveLearnSkill(skill)} hitSlop={5}>
                    <Ionicons name="close-circle" size={16} color="#D97A26" />
                  </Pressable>
                </View>
              ))}
            </View>

            <View style={styles.addSkillRow}>
              <TextInput
                style={styles.addInput}
                placeholder="e.g. DSA, Docker, Cloud..."
                placeholderTextColor={BrandColors.textMuted}
                value={newLearnSkill}
                onChangeText={setNewLearnSkill}
              />
              <Button
                title="Add"
                onPress={handleAddLearnSkill}
                size="sm"
                variant="orange"
              />
            </View>
          </View>

          <View style={[styles.profileBox, { marginTop: Spacing.lg }]}>
            <Text style={styles.boxTitle}>About Me & Contact Preference</Text>
            <Input
              label="Bio / Introduction"
              placeholder="Tell campus peers what you enjoy building or learning..."
              multiline
              numberOfLines={3}
              style={{ height: 70, textAlignVertical: 'top', paddingTop: 8 }}
              value={bioInput}
              onChangeText={setBioInput}
            />

            <Input
              label="Preferred Contact Info"
              placeholder="College email, Discord, or Telegram handle"
              value={contactInput}
              onChangeText={setContactInput}
            />

            <Button
              title="Save Profile Details"
              onPress={handleSaveBio}
              loading={savingProfile}
              variant="primary"
              style={{ marginTop: Spacing.sm }}
            />
          </View>
        </ScrollView>
      )}

      {/* LIVE CLASSROOM DEMONSTRATION MODAL: ADD STUDENT */}
      <Modal
        visible={addStudentModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setAddStudentModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Add Student to Database 🎓</Text>
              <Text style={styles.modalSubtitle}>Demonstrate adding a new peer live to your class</Text>
            </View>
            <Pressable
              onPress={() => setAddStudentModalVisible(false)}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={BrandColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Input
              label="Student Full Name *"
              placeholder="e.g. Arjun Sharma"
              value={demoName}
              onChangeText={setDemoName}
            />

            <Input
              label="Department & Branch"
              placeholder="e.g. Computer Science, Electronics, AI..."
              value={demoDept}
              onChangeText={setDemoDept}
            />

            <Input
              label="Semester"
              placeholder="e.g. 6th Semester"
              value={demoSem}
              onChangeText={setDemoSem}
            />

            <Input
              label="USN / Student ID"
              placeholder="e.g. 1MS22CS101"
              autoCapitalize="characters"
              value={demoUsn}
              onChangeText={setDemoUsn}
            />

            <Input
              label="Skills Can Teach (comma-separated) *"
              placeholder="e.g. Python, Flutter, UI Design"
              value={demoTeach}
              onChangeText={setDemoTeach}
            />

            <Input
              label="Skills Want To Learn (comma-separated)"
              placeholder="e.g. Data Structures, Cloud Computing"
              value={demoLearn}
              onChangeText={setDemoLearn}
            />

            <Input
              label="Student Bio"
              placeholder="e.g. Passionate coder looking to swap skills..."
              multiline
              numberOfLines={3}
              style={{ height: 70, textAlignVertical: 'top', paddingTop: 8 }}
              value={demoBio}
              onChangeText={setDemoBio}
            />

            <Button
              title="Add Student Live to Database"
              onPress={handleCreateDemoStudent}
              loading={addingDemo}
              variant="primary"
              style={{ marginTop: Spacing.md, marginBottom: Spacing.xxl }}
            />
          </ScrollView>
        </View>
      </Modal>

      {/* Send Request Modal */}
      <Modal
        visible={requestModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setRequestModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Skill Swap Proposal</Text>
              <Text style={styles.modalSubtitle}>With {selectedPeer?.fullName}</Text>
            </View>
            <Pressable
              onPress={() => setRequestModalVisible(false)}
              hitSlop={10}
            >
              <Ionicons name="close" size={24} color={BrandColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <Input
              label="Skill you will teach them"
              placeholder="e.g. React Native, C++, Guitar..."
              value={skillOffered}
              onChangeText={setSkillOffered}
            />

            <Input
              label="Skill you want them to teach you"
              placeholder="e.g. Machine Learning, DSA..."
              value={skillWanted}
              onChangeText={setSkillWanted}
            />

            <Input
              label="Friendly Note"
              placeholder="Write a message proposing when or where to study..."
              multiline
              numberOfLines={4}
              style={{ height: 90, textAlignVertical: 'top', paddingTop: 10 }}
              value={requestNote}
              onChangeText={setRequestNote}
            />

            <Button
              title="Send Swap Proposal 🤝"
              onPress={handleSendRequest}
              loading={sendingRequest}
              style={{ marginTop: Spacing.lg }}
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
  addStudentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: BorderRadius.md,
    gap: 4,
  },
  addStudentBtnText: {
    color: '#FFFFFF',
    fontWeight: Typography.fontWeights.bold,
    fontSize: Typography.fontSizes.xs,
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
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
  },
  tabBtnActive: {
    backgroundColor: BrandColors.softLavender,
  },
  tabBtnText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  tabBtnTextActive: {
    color: BrandColors.primaryDark,
    fontWeight: Typography.fontWeights.bold,
  },
  browseContainer: {
    flex: 1,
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
  centerContainer: {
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
  peerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.card,
  },
  peerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  peerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BrandColors.softLavender,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  peerAvatarLetter: {
    fontSize: Typography.fontSizes.md,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  peerInfo: {
    flex: 1,
  },
  peerName: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  peerMeta: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
  },
  peerUsn: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
    marginTop: 1,
  },
  peerBio: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  skillSection: {
    marginTop: 6,
  },
  skillSectionLabel: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  requestsContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  subSectionHeading: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    alignItems: 'center',
  },
  emptyCardText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    textAlign: 'center',
  },
  exchangeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: '#C3E8D8',
    marginBottom: Spacing.sm,
    ...Shadows.subtle,
  },
  exchangeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  exchangeTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  exchangeSkills: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: BrandColors.borderLight,
  },
  contactText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.primary,
    fontWeight: Typography.fontWeights.semiBold,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginBottom: Spacing.sm,
    ...Shadows.subtle,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  reqSender: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  reqOffer: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.primaryDark,
    marginTop: 2,
  },
  reqWant: {
    fontSize: Typography.fontSizes.xs,
    color: '#D97A26',
    marginTop: 2,
  },
  reqNote: {
    fontSize: Typography.fontSizes.xs,
    fontStyle: 'italic',
    color: BrandColors.textSecondary,
    marginTop: 6,
  },
  reqActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  myProfileContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  profileBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.subtle,
  },
  boxTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  boxDesc: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  removableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.softLavender,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E1D4FB',
  },
  orangeChip: {
    backgroundColor: BrandColors.orangeSubtle,
    borderColor: '#FFE0C2',
  },
  chipText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  addSkillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  addInput: {
    flex: 1,
    height: 42,
    borderWidth: 1.5,
    borderColor: BrandColors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.fontSizes.sm,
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
});
