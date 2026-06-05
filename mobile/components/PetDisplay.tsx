import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { Pet } from '../constants/pets';
import { COLORS } from '../constants/theme';

interface Props {
  pet: Pet;
  progress: number; // 0–1+ (spending / budget)
}

const SIZE = 220;
const SW = 14;
const R = (SIZE - SW) / 2;
const CIRC = 2 * Math.PI * R;

function ringColor(p: number) {
  if (p >= 1)   return COLORS.red;
  if (p >= 0.8) return COLORS.orange;
  if (p >= 0.6) return COLORS.amber;
  return COLORS.green;
}

export default function PetDisplay({ pet, progress }: Props) {
  const clamped = Math.min(progress, 1);
  const offset  = CIRC * (1 - clamped);
  const color   = ringColor(progress);

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Circle cx={SIZE/2} cy={SIZE/2} r={R} stroke="#E5E5EA" strokeWidth={SW} fill="none" />
        <Circle
          cx={SIZE/2} cy={SIZE/2} r={R}
          stroke={color} strokeWidth={SW} fill="none"
          strokeDasharray={CIRC} strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90" originX={SIZE/2} originY={SIZE/2}
        />
      </Svg>
      <Text style={styles.emoji}>{pet.emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:  { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 100, textAlign: 'center' },
});
