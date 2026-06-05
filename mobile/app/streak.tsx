import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';

const { width: W } = Dimensions.get('window');
const CIRCLE_SIZE = 160;
const SW = 12;
const R  = (CIRCLE_SIZE - SW) / 2;
const CIRC = 2 * Math.PI * R;

type Tab = 'Days' | 'Weeks' | 'Months';

const BAR_MAX_H = 100;

function SpendingCircle({ progress }: { progress: number }) {
  const offset = CIRC * (1 - Math.min(progress, 1));
  const color  = progress >= 1 ? COLORS.red : progress >= 0.8 ? COLORS.orange : COLORS.primary;
  const pct    = Math.round(progress * 100);
  return (
    <View style={circle.wrap}>
      <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE} style={StyleSheet.absoluteFill}>
        <Circle cx={CIRCLE_SIZE/2} cy={CIRCLE_SIZE/2} r={R} stroke="#E5E5EA" strokeWidth={SW} fill="none" />
        <Circle
          cx={CIRCLE_SIZE/2} cy={CIRCLE_SIZE/2} r={R}
          stroke={color} strokeWidth={SW} fill="none"
          strokeDasharray={CIRC} strokeDashoffset={offset}
          strokeLinecap="round" rotation="-90"
          originX={CIRCLE_SIZE/2} originY={CIRCLE_SIZE/2}
        />
      </Svg>
      <Text style={[circle.pct, { color }]}>{pct}%</Text>
      <Text style={circle.label}>THIS MONTH</Text>
    </View>
  );
}

function BarChart({ data }: { data: { day: string; amount: number }[] }) {
  const maxAmt = Math.max(...data.map(d => d.amount), 1);
  return (
    <View style={bar.wrap}>
      <Text style={bar.heading}>Last 7 days</Text>
      <View style={bar.bars}>
        {data.map((d, i) => {
          const h = (d.amount / maxAmt) * BAR_MAX_H;
          return (
            <View key={i} style={bar.col}>
              <Text style={bar.val}>{d.amount > 0 ? `$${d.amount}` : ''}</Text>
              <View style={bar.barBg}>
                <View style={[bar.barFill, { height: h, backgroundColor: COLORS.primary }]} />
              </View>
              <Text style={bar.dayLabel}>{d.day}</Text>
            </View>
          );
        })}
      </View>
      <View style={bar.legend}>
        <View style={[bar.legendDot, { backgroundColor: COLORS.primary }]} />
        <Text style={bar.legendText}>DoorDash Spending</Text>
      </View>
    </View>
  );
}

function todayStr() { return new Date().toISOString().split('T')[0]; }

function CalendarView({ selectedDate, onSelectDate }: { selectedDate: string; onSelectDate: (d: string) => void }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const days = new Date(year, month, 0).getDate();
  const firstDow = new Date(year, month - 1, 1).getDay();
  const cells: (number | null)[] = [...Array(firstDow).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const todayDay = now.getDate();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long' });
  const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <View style={cal.wrap}>
      <Text style={cal.monthLabel}>{monthLabel}</Text>
      <View style={cal.dowRow}>
        {DOW.map((d, i) => <Text key={i} style={cal.dowText}>{d}</Text>)}
      </View>
      <View style={cal.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={cal.cell} />;
          const key = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const isToday = day === todayDay;
          const isSelected = key === selectedDate;
          return (
            <TouchableOpacity key={i} style={cal.cell} onPress={() => onSelectDate(key)}>
              <View style={[
                cal.dot,
                isToday && cal.dotToday,
                isSelected && !isToday && cal.dotSelected,
              ]}>
                <Text style={[cal.dayNum, (isToday || isSelected) && cal.dayNumLight]}>{day}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function StreakScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Days');
  const [selectedDate, setSelectedDate] = useState(todayStr());

  const progress = 0;
  const tx: { transaction_id: string; amount: number }[] = [];
  const dateTotalAmt = tx.reduce((s, t) => s + t.amount, 0);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* close */}
      <TouchableOpacity style={[styles.closeBtn, { top: insets.top + 12 }]} onPress={() => router.back()}>
        <Text style={styles.closeX}>✕</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}>

        {/* circle */}
        <View style={{ alignItems: 'center', marginTop: 20, marginBottom: 24 }}>
          <SpendingCircle progress={progress} />
        </View>

        {/* tabs */}
        <View style={styles.tabRow}>
          {(['Days', 'Weeks', 'Months'] as Tab[]).map(t => (
            <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* bar chart */}
        <BarChart data={[]} />

        {/* calendar */}
        <CalendarView selectedDate={selectedDate} onSelectDate={setSelectedDate} />

        {/* selected date detail */}
        <View style={styles.dateDetail}>
          <Text style={styles.dateTitle}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </Text>
          {tx.length === 0 ? (
            <Text style={styles.noEntries}>No DoorDash orders</Text>
          ) : (
            <>
              <Text style={styles.dateAmt}>${dateTotalAmt.toFixed(2)} spent</Text>
              {tx.map(t => (
                <View key={t.transaction_id} style={styles.txRow}>
                  <Text style={styles.txName}>DoorDash</Text>
                  <Text style={styles.txAmt}>-${t.amount.toFixed(2)}</Text>
                </View>
              ))}
            </>
          )}
          <TouchableOpacity style={styles.addBtn}>
            <Text style={styles.addBtnText}>Add a manual entry</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:          { flex: 1, backgroundColor: '#fff' },
  closeBtn:      { position: 'absolute', right: 16, zIndex: 10, width: 36, height: 36, borderRadius: 18, backgroundColor: '#F2F2F7', alignItems: 'center', justifyContent: 'center' },
  closeX:        { fontSize: 15, color: COLORS.textSecondary, fontWeight: '600' },
  tabRow:        { flexDirection: 'row', backgroundColor: '#F2F2F7', borderRadius: 12, marginHorizontal: 16, padding: 3, marginBottom: 20 },
  tab:           { flex: 1, borderRadius: 10, paddingVertical: 7, alignItems: 'center' },
  tabActive:     { backgroundColor: '#fff' },
  tabText:       { fontSize: 14, color: COLORS.textMuted, fontWeight: '500' },
  tabTextActive: { color: COLORS.textPrimary, fontWeight: '700' },
  dateDetail:    { marginHorizontal: 16, marginTop: 8 },
  dateTitle:     { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 6 },
  noEntries:     { fontSize: 15, color: COLORS.textMuted, marginBottom: 16 },
  dateAmt:       { fontSize: 15, color: COLORS.textSecondary, marginBottom: 10 },
  txRow:         { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: COLORS.separator },
  txName:        { fontSize: 15, color: COLORS.textPrimary },
  txAmt:         { fontSize: 15, fontWeight: '600', color: COLORS.red },
  addBtn:        { borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 24, paddingVertical: 12, alignItems: 'center', marginTop: 16 },
  addBtnText:    { color: COLORS.primary, fontWeight: '600', fontSize: 15 },
});

const circle = StyleSheet.create({
  wrap:  { width: CIRCLE_SIZE, height: CIRCLE_SIZE, alignItems: 'center', justifyContent: 'center' },
  pct:   { fontSize: 34, fontWeight: '800' },
  label: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', letterSpacing: 0.5, marginTop: 2 },
});

const bar = StyleSheet.create({
  wrap:      { backgroundColor: '#F8F8F8', marginHorizontal: 16, borderRadius: 18, padding: 16, marginBottom: 16 },
  heading:   { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  bars:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: BAR_MAX_H + 20 },
  col:       { alignItems: 'center', flex: 1 },
  val:       { fontSize: 9, color: COLORS.primary, fontWeight: '600', marginBottom: 2 },
  barBg:     { width: 22, backgroundColor: '#E5E5EA', borderRadius: 6, height: BAR_MAX_H, justifyContent: 'flex-end' },
  barFill:   { width: '100%', borderRadius: 6 },
  dayLabel:  { fontSize: 12, color: COLORS.textMuted, marginTop: 6 },
  legend:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText:{ fontSize: 12, color: COLORS.textSecondary },
});

const cal = StyleSheet.create({
  wrap:       { marginHorizontal: 16, marginBottom: 16 },
  monthLabel: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 12 },
  dowRow:     { flexDirection: 'row', marginBottom: 4 },
  dowText:    { flex: 1, textAlign: 'center', fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  grid:       { flexDirection: 'row', flexWrap: 'wrap' },
  cell:       { width: `${100/7}%`, alignItems: 'center', paddingVertical: 4 },
  dot:        { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  dotGreen:   { backgroundColor: COLORS.green },
  dotRed:     { backgroundColor: COLORS.red },
  dotToday:   { backgroundColor: COLORS.textPrimary },
  dotSelected:{ backgroundColor: '#E5E5EA' },
  dayNum:     { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  dayNumLight:{ color: '#fff' },
});
