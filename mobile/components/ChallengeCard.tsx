import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { Challenge } from '../constants/challenges';
import { PETS } from '../constants/pets';
import { COLORS } from '../constants/theme';

interface Props {
  challenge: Challenge;
  onStart: () => void;
  onSeeRules: () => void;
}

export default function ChallengeCard({ challenge, onStart, onSeeRules }: Props) {
  const pet = PETS.find(p => p.id === challenge.unlocksPetId);

  return (
    <View style={styles.outer}>
      {/* header row */}
      <View style={styles.header}>
        <View style={styles.headerIcon}><Text style={{ fontSize: 16 }}>🏆</Text></View>
        <Text style={styles.headerLabel}>Popular Challenge</Text>
        <View style={styles.headerIcon}><Text style={{ fontSize: 16 }}>{pet?.emoji ?? '🎁'}</Text></View>
      </View>

      {/* inner coloured card */}
      <View style={[styles.inner, { backgroundColor: challenge.color }]}>
        <View style={styles.textBlock}>
          <Text style={styles.dayLabel}>
            {challenge.days > 0 ? `${challenge.days}-DAY CHALLENGE` : 'ULTIMATE CHALLENGE'}
          </Text>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.desc}>{challenge.description}</Text>
        </View>

        {/* reward pet floats top-right */}
        <Text style={styles.rewardEmoji}>{pet?.emoji ?? '🎁'}</Text>

        <TouchableOpacity style={styles.startBtn} onPress={onStart}>
          <Text style={styles.startText}>START NOW</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSeeRules}>
          <Text style={styles.rulesText}>SEE CHALLENGE RULES</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer:       { backgroundColor: COLORS.purpleLight, borderRadius: 24, padding: 14, marginHorizontal: 16 },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  headerIcon:  { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  headerLabel: { fontSize: 15, fontWeight: '600', color: COLORS.purple },
  inner:       { borderRadius: 18, padding: 20, overflow: 'hidden', alignItems: 'center' },
  textBlock:   { alignSelf: 'flex-start', width: '65%' },
  dayLabel:    { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.65)', letterSpacing: 0.5, marginBottom: 6 },
  title:       { fontSize: 26, fontWeight: '800', color: '#fff', lineHeight: 30, marginBottom: 8 },
  desc:        { fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 19 },
  rewardEmoji: { position: 'absolute', right: -8, top: -8, fontSize: 96 },
  startBtn:    { backgroundColor: '#1C1C1E', borderRadius: 30, paddingHorizontal: 40, paddingVertical: 14, marginTop: 22, marginBottom: 12, width: '80%', alignItems: 'center' },
  startText:   { color: '#fff', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  rulesText:   { fontSize: 11, color: 'rgba(255,255,255,0.65)', fontWeight: '600', letterSpacing: 0.5, marginBottom: 4 },
});
