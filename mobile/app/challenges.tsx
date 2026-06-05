import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CHALLENGES } from '../constants/challenges';
import { PETS } from '../constants/pets';
import { COLORS } from '../constants/theme';
import { getCompletedChallenges } from '../services/storage';

export default function ChallengesScreen() {
  const insets = useSafeAreaInsets();
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    getCompletedChallenges().then(setCompleted);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* purple header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Challenges</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerText}>💸  Share your progress? Tag us on social!</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          Build better spending habits — {completed.length}/{CHALLENGES.length} 🏆
        </Text>

        <View style={styles.list}>
          {CHALLENGES.map((c) => {
            const pet  = PETS.find(p => p.id === c.unlocksPetId);
            const done = completed.includes(c.id);
            return (
              <TouchableOpacity key={c.id} style={[styles.card, { backgroundColor: c.color }]} activeOpacity={0.85}>
                <View style={styles.cardLeft}>
                  <Text style={styles.cardLabel}>
                    {c.days > 0 ? `${c.days}-DAY CHALLENGE` : 'ULTIMATE'}
                  </Text>
                  <Text style={styles.cardTitle}>{c.title}</Text>
                  <Text style={styles.cardUnlock}>
                    Unlocks {pet?.emoji}  {done ? '✓ Done' : '🔒 Locked'}
                  </Text>
                </View>
                <Text style={styles.cardEmoji}>
                  {done ? pet?.emoji : '🔒'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 40 + insets.bottom }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:       { flex: 1, backgroundColor: '#fff' },
  header:     { backgroundColor: COLORS.purple, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  backBtn:    { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  backArrow:  { fontSize: 26, color: '#fff', fontWeight: '300', lineHeight: 30 },
  headerTitle:{ fontSize: 17, fontWeight: '700', color: '#fff' },
  banner:     { backgroundColor: COLORS.purple, paddingHorizontal: 16, paddingBottom: 14 },
  bannerText: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center' },
  subtitle:   { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 16, paddingHorizontal: 20 },
  list:       { paddingHorizontal: 16, gap: 12 },
  card:       { borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', minHeight: 96 },
  cardLeft:   { flex: 1 },
  cardLabel:  { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 0.5, marginBottom: 4 },
  cardTitle:  { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 6 },
  cardUnlock: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  cardEmoji:  { fontSize: 56, marginLeft: 8 },
});
