import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { PETS } from '../constants/pets';
import { COLORS } from '../constants/theme';

interface Props {
  activePetId: string;
  unlockedPets: string[];
  onSelect: (id: string) => void;
}

export default function PetPicker({ activePetId, unlockedPets, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {PETS.map((pet) => {
        const unlocked = unlockedPets.includes(pet.id);
        const active   = pet.id === activePetId;
        return (
          <TouchableOpacity
            key={pet.id}
            style={[styles.item, active && styles.active]}
            onPress={() => unlocked && onSelect(pet.id)}
            activeOpacity={unlocked ? 0.7 : 1}
          >
            <Text style={[styles.emoji, !unlocked && styles.dim]}>
              {unlocked ? pet.emoji : '🔒'}
            </Text>
            <Text style={[styles.name, !unlocked && styles.dimText]}>
              {unlocked ? pet.name : '???'}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row:      { paddingHorizontal: 16, gap: 6 },
  item:     { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  active:   { backgroundColor: 'rgba(91,199,220,0.12)', borderColor: COLORS.primary },
  emoji:    { fontSize: 30 },
  dim:      { opacity: 0.35 },
  name:     { fontSize: 11, color: COLORS.textSecondary, marginTop: 3, fontWeight: '500' },
  dimText:  { color: COLORS.textMuted },
});
