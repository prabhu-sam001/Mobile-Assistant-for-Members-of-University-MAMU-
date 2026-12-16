import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Share,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { MamuMascot } from '../../components/MamuMascot';
import { Badge } from '../../components/Badge';
import { BrandColors, Typography, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import {
  getCareerMateResponse,
  getCareerAssistantStatus,
  PRACTICE_QUESTIONS,
  RESUME_TIPS,
} from '../../services/careerMateService';
import { ChatMessage, CareerModuleTopic, PracticeQuestion } from '../../types/careerMate';

export default function CareerMateScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();
  const scrollViewRef = useRef<any>(null);

  const [activeMode, setActiveMode] = useState<'chat' | 'practice' | 'resume'>('chat');
  const [selectedTopic, setSelectedTopic] = useState<CareerModuleTopic>('technical');
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Practice question card state
  const [practiceTopic, setPracticeTopic] = useState<string>('All');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const studentFirstName = profile?.fullName?.split(' ')[0] || 'Friend';
  const engineStatus = getCareerAssistantStatus();

  // Chat conversation
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'mamu',
      text: `Hey ${studentFirstName}! I am CareerMate, your campus placement companion. 🚀\n\nI can help you audit resume bullets, practice technical coding questions, prepare HR STAR answers, and review core CS subjects. Ask me anything!`,
      timestamp: Date.now(),
      suggestions: [
        'Review my resume bullets',
        'Top 5 technical interview questions',
        'How to answer HR "Tell me about yourself"',
        'Explain ACID properties in SQL',
      ],
    },
  ]);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await getCareerMateResponse(text, selectedTopic);
      const mamuMsg: ChatMessage = {
        id: `mamu-${Date.now()}`,
        sender: 'mamu',
        text: response.text,
        timestamp: Date.now(),
        suggestions: response.suggestions,
      };

      setMessages((prev) => [...prev, mamuMsg]);
    } catch (err) {
      console.warn('Error fetching assistant response:', err);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleAnswerReveal = (id: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleShareAnswer = async (q: PracticeQuestion) => {
    try {
      await Share.share({
        message: `Campus Interview Question (${q.topic}):\n\nQ: ${q.question}\n\nKey Solution: ${q.sampleAnswer}\n\nShared via MAMU - Campus Companion`,
      });
    } catch (e) {
      // ignore
    }
  };

  const filteredPracticeQuestions =
    practiceTopic === 'All'
      ? PRACTICE_QUESTIONS
      : PRACTICE_QUESTIONS.filter((q) => q.topic.includes(practiceTopic));

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenHeader
        title="CareerMate"
        subtitle="AI Placement & Career Assistant"
        rightAction={
          <Pressable
            style={styles.clearChatBtn}
            onPress={() =>
              setMessages([
                {
                  id: `welcome-${Date.now()}`,
                  sender: 'mamu',
                  text: `Chat cleared! How can I help with your campus placement preparation today?`,
                  timestamp: Date.now(),
                  suggestions: [
                    'Review my resume bullets',
                    'Practice DSA interview questions',
                    'STAR method for HR rounds',
                  ],
                },
              ])
            }
            hitSlop={10}
          >
            <Ionicons name="refresh-outline" size={18} color={BrandColors.primary} />
          </Pressable>
        }
      />

      {/* Engine Status Banner */}
      <View style={styles.engineStatusBanner}>
        <View style={styles.statusDot} />
        <Text style={styles.engineStatusText}>
          {engineStatus.engineName} • {engineStatus.description}
        </Text>
      </View>

      {/* Mode Switcher */}
      <View style={styles.modeContainer}>
        <Pressable
          style={[styles.modeBtn, activeMode === 'chat' && styles.modeBtnActive]}
          onPress={() => setActiveMode('chat')}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={16}
            color={activeMode === 'chat' ? BrandColors.primaryDark : BrandColors.textSecondary}
          />
          <Text style={[styles.modeText, activeMode === 'chat' && styles.modeTextActive]}>
            Assistant Chat
          </Text>
        </Pressable>

        <Pressable
          style={[styles.modeBtn, activeMode === 'practice' && styles.modeBtnActive]}
          onPress={() => setActiveMode('practice')}
        >
          <Ionicons
            name="school-outline"
            size={16}
            color={activeMode === 'practice' ? BrandColors.primaryDark : BrandColors.textSecondary}
          />
          <Text style={[styles.modeText, activeMode === 'practice' && styles.modeTextActive]}>
            Practice Deck
          </Text>
        </Pressable>

        <Pressable
          style={[styles.modeBtn, activeMode === 'resume' && styles.modeBtnActive]}
          onPress={() => setActiveMode('resume')}
        >
          <Ionicons
            name="document-text-outline"
            size={16}
            color={activeMode === 'resume' ? BrandColors.primaryDark : BrandColors.textSecondary}
          />
          <Text style={[styles.modeText, activeMode === 'resume' && styles.modeTextActive]}>
            Resume Tips
          </Text>
        </Pressable>
      </View>

      {/* MODE 1: CHAT INTERFACE */}
      {activeMode === 'chat' && (
        <View style={styles.chatContainer}>
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={[styles.chatScroll, { paddingBottom: Spacing.xl }]}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageRow,
                    isUser ? styles.messageRowUser : styles.messageRowMamu,
                  ]}
                >
                  {!isUser ? (
                    <View style={styles.mamuAvatar}>
                      <MamuMascot size={32} pose="happy" />
                    </View>
                  ) : null}

                  <View
                    style={[
                      styles.bubble,
                      isUser ? styles.bubbleUser : styles.bubbleMamu,
                    ]}
                  >
                    <Text
                      style={[
                        styles.bubbleText,
                        isUser ? styles.bubbleTextUser : styles.bubbleTextMamu,
                      ]}
                    >
                      {msg.text}
                    </Text>

                    {/* Quick suggestion chips */}
                    {msg.suggestions && msg.suggestions.length > 0 ? (
                      <View style={styles.suggestionsContainer}>
                        {msg.suggestions.map((sug, idx) => (
                          <Pressable
                            key={`sug-${idx}`}
                            style={styles.suggestionChip}
                            onPress={() => handleSendMessage(sug)}
                          >
                            <Text style={styles.suggestionText}>+ {sug}</Text>
                          </Pressable>
                        ))}
                      </View>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {isTyping && (
              <View style={[styles.messageRow, styles.messageRowMamu]}>
                <View style={styles.mamuAvatar}>
                  <MamuMascot size={32} pose="thinking" />
                </View>
                <View style={[styles.bubble, styles.bubbleMamu, styles.typingBubble]}>
                  <ActivityIndicator size="small" color={BrandColors.primary} />
                  <Text style={styles.typingText}>MAMU is preparing recommendations...</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Chat Input Bar */}
          <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <TextInput
              style={styles.chatInput}
              placeholder="Ask CareerMate (e.g. review my resume, mock interview)..."
              placeholderTextColor={BrandColors.textMuted}
              value={inputMessage}
              onChangeText={setInputMessage}
              onSubmitEditing={() => handleSendMessage()}
              returnKeyType="send"
            />
            <Pressable
              style={[
                styles.sendButton,
                !inputMessage.trim() && styles.sendButtonDisabled,
              ]}
              onPress={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isTyping}
            >
              <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      )}

      {/* MODE 2: PRACTICE DECK */}
      {activeMode === 'practice' && (
        <ScrollView
          style={styles.deckContainer}
          contentContainerStyle={[styles.deckContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Subject Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillsRow}>
            {['All', 'DSA', 'DBMS', 'OS', 'HR'].map((topic) => (
              <Pressable
                key={topic}
                style={[styles.topicPill, practiceTopic === topic && styles.topicPillActive]}
                onPress={() => setPracticeTopic(topic)}
              >
                <Text
                  style={[
                    styles.topicPillText,
                    practiceTopic === topic && styles.topicPillTextActive,
                  ]}
                >
                  {topic}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {filteredPracticeQuestions.map((q) => {
            const isRevealed = !!revealedAnswers[q.id];
            return (
              <View key={q.id} style={styles.questionCard}>
                <View style={styles.qHeader}>
                  <Badge label={q.topic} variant="purple" size="sm" />
                  <Badge
                    label={q.difficulty}
                    variant={
                      q.difficulty === 'Easy'
                        ? 'green'
                        : q.difficulty === 'Medium'
                        ? 'orange'
                        : 'red'
                    }
                    size="sm"
                  />
                </View>

                <Text style={styles.questionTitle}>{q.question}</Text>

                {/* Hint banner */}
                <View style={styles.hintBanner}>
                  <Ionicons name="bulb-outline" size={14} color="#D97A26" />
                  <Text style={styles.hintText}>{q.answerHint}</Text>
                </View>

                {/* Answer toggle */}
                {isRevealed ? (
                  <View style={styles.answerBox}>
                    <Text style={styles.answerLabel}>Sample Interview Response:</Text>
                    <Text style={styles.answerText}>{q.sampleAnswer}</Text>
                  </View>
                ) : null}

                <View style={styles.qFooter}>
                  <Pressable
                    style={styles.revealBtn}
                    onPress={() => toggleAnswerReveal(q.id)}
                  >
                    <Ionicons
                      name={isRevealed ? 'eye-off-outline' : 'eye-outline'}
                      size={15}
                      color={BrandColors.primary}
                    />
                    <Text style={styles.revealBtnText}>
                      {isRevealed ? 'Hide Response' : 'Reveal Solution'}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.shareBtn}
                    onPress={() => handleShareAnswer(q)}
                    hitSlop={5}
                  >
                    <Ionicons name="share-social-outline" size={16} color={BrandColors.textSecondary} />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* MODE 3: RESUME TIPS */}
      {activeMode === 'resume' && (
        <ScrollView
          style={styles.deckContainer}
          contentContainerStyle={[styles.deckContent, { paddingBottom: insets.bottom + 90 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.resumeHero}>
            <Text style={styles.resumeHeroTitle}>Campus Resume Masterclass</Text>
            <Text style={styles.resumeHeroSub}>
              Essential formatting and bullet guidelines to pass ATS scanners and impress campus recruiters.
            </Text>
          </View>

          {RESUME_TIPS.map((tip, idx) => (
            <View key={`tip-${idx}`} style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Ionicons
                  name={tip.icon as any}
                  size={20}
                  color={BrandColors.primary}
                  style={{ marginRight: 8 }}
                />
                <Text style={styles.tipHeaderTitle}>{tip.title}</Text>
              </View>

              <Text style={styles.tipDesc}>{tip.description}</Text>

              <View style={styles.tipExampleBox}>
                <Text style={styles.tipExampleLabel}>Real-World Example:</Text>
                <Text style={styles.tipExampleText}>{tip.example}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.warmBackground,
  },
  clearChatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BrandColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  engineStatusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.softLavender,
    marginHorizontal: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: BorderRadius.round,
    marginBottom: Spacing.xs,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: BrandColors.success,
    marginRight: 6,
  },
  engineStatusText: {
    fontSize: 10,
    fontWeight: Typography.fontWeights.medium,
    color: BrandColors.primaryDark,
    flex: 1,
  },
  modeContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.md,
    padding: 3,
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginVertical: Spacing.xs,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  modeBtnActive: {
    backgroundColor: BrandColors.softLavender,
  },
  modeText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    fontWeight: Typography.fontWeights.medium,
  },
  modeTextActive: {
    color: BrandColors.primaryDark,
    fontWeight: Typography.fontWeights.bold,
  },
  chatContainer: {
    flex: 1,
  },
  chatScroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    alignItems: 'flex-end',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowMamu: {
    justifyContent: 'flex-start',
  },
  mamuAvatar: {
    marginRight: Spacing.xs,
  },
  bubble: {
    maxWidth: '82%',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  bubbleUser: {
    backgroundColor: BrandColors.primary,
    borderBottomRightRadius: 2,
    ...Shadows.subtle,
  },
  bubbleMamu: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BrandColors.border,
    borderBottomLeftRadius: 2,
    ...Shadows.subtle,
  },
  bubbleText: {
    fontSize: Typography.fontSizes.sm,
    lineHeight: 20,
  },
  bubbleTextUser: {
    color: '#FFFFFF',
  },
  bubbleTextMamu: {
    color: BrandColors.textPrimary,
  },
  suggestionsContainer: {
    marginTop: Spacing.sm,
    gap: 6,
  },
  suggestionChip: {
    backgroundColor: BrandColors.softLavender,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  suggestionText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.primaryDark,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  typingText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    fontStyle: 'italic',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: BrandColors.border,
    gap: Spacing.sm,
  },
  chatInput: {
    flex: 1,
    height: 44,
    backgroundColor: BrandColors.warmBackground,
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.fontSizes.sm,
    color: BrandColors.textPrimary,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  deckContainer: {
    flex: 1,
  },
  deckContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    gap: Spacing.md,
  },
  pillsRow: {
    marginBottom: Spacing.xs,
  },
  topicPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.round,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BrandColors.border,
    marginRight: Spacing.xs,
  },
  topicPillActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  topicPillText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.semiBold,
    color: BrandColors.textPrimary,
  },
  topicPillTextActive: {
    color: '#FFFFFF',
  },
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.subtle,
  },
  qHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  questionTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  hintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.orangeSubtle,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
    gap: 6,
    marginBottom: Spacing.sm,
  },
  hintText: {
    fontSize: Typography.fontSizes.xs,
    color: '#D97A26',
    flex: 1,
  },
  answerBox: {
    backgroundColor: BrandColors.softLavender,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  answerLabel: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
    marginBottom: 4,
  },
  answerText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textPrimary,
    lineHeight: 18,
  },
  qFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: BrandColors.borderLight,
  },
  revealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  revealBtnText: {
    fontSize: Typography.fontSizes.xs,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primary,
  },
  shareBtn: {
    padding: 4,
  },
  resumeHero: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
  },
  resumeHeroTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
  },
  resumeHeroSub: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  tipCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: BrandColors.border,
    ...Shadows.subtle,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  tipHeaderTitle: {
    fontSize: Typography.fontSizes.base,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.textPrimary,
  },
  tipDesc: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  tipExampleBox: {
    backgroundColor: BrandColors.softLavender,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  tipExampleLabel: {
    fontSize: 11,
    fontWeight: Typography.fontWeights.bold,
    color: BrandColors.primaryDark,
    marginBottom: 2,
  },
  tipExampleText: {
    fontSize: Typography.fontSizes.xs,
    color: BrandColors.textPrimary,
    lineHeight: 17,
  },
});
