import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions, ActivityIndicator, Alert,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { COLORS } from '../constants/theme';
import {
  getMonthlyBudget, getProfileAvatar, getManualTransactions,
  getDailyBudget, setDailyBudget,
  getHiddenTransactionIds, hideTransaction, deleteManualTransaction,
} from '../services/storage';
import type { ManualTransaction } from '../services/storage';
import { fetchDoorDashTransactions, checkBankStatus } from '../services/api';
import type { Transaction } from '../services/api';

type AnyTransaction = (Transaction | ManualTransaction);

const { width: W } = Dimensions.get('window');
const CHART_W = W - 64;

type Tab = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
const TABS: Tab[] = ['Daily', 'Weekly', 'Monthly', 'Yearly'];

function todayStr() { return new Date().toISOString().split('T')[0]; }
function sumAmount(txs: Transaction[]) {
  return parseFloat(txs.reduce((s, t) => s + t.amount, 0).toFixed(2));
}
function filterByDate(txs: Transaction[], date: string) {
  return txs.filter(t => t.date === date);
}
function filterByWeek(txs: Transaction[]) {
  const d = new Date();
  const day = d.getDay();
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  const start = d.toISOString().split('T')[0];
  return txs.filter(t => t.date >= start && t.date <= todayStr());
}
function filterByYear(txs: Transaction[], year: number) {
  return txs.filter(t => t.date.startsWith(String(year)));
}
function groupByMonthChart(txs: Transaction[], year: number) {
  const monthLabels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const data = Array(12).fill(0);
  txs.forEach(t => {
    if (t.date.startsWith(String(year))) {
      data[parseInt(t.date.split('-')[1], 10) - 1] += t.amount;
    }
  });
  const cur = new Date().getMonth();
  return {
    labels: monthLabels.slice(0, cur + 1),
    values: data.slice(0, cur + 1).map(v => parseFloat(v.toFixed(2))),
  };
}
function groupByWeekChart(txs: Transaction[]) {
  const dayLabels = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const labels: string[] = [], values: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    labels.push(dayLabels[d.getDay()]);
    values.push(sumAmount(txs.filter(t => t.date === d.toISOString().split('T')[0])));
  }
  return { labels, values };
}
function getMerchantName(t: Transaction) { return t.merchant_name || t.name; }
function formatDate(s: string) {
  return new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const CHART_CONFIG = {
  backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff',
  decimalPlaces: 0, color: (o = 1) => `rgba(136, 190, 90, ${o})`,
  labelColor: () => COLORS.textSecondary, barPercentage: 0.6,
};

const CARD_SHADOW = {
  shadowColor: '#000' as string,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.09,
  shadowRadius: 18,
  elevation: 5,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.9)' as string,
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('Daily');
  const [transactions, setTransactions] = useState<AnyTransaction[]>([]);
  const [monthlyBudget, setMonthlyBudget_] = useState(200);
  const [dailyBudgetOverride, setDailyBudgetOverride] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [avatar, setAvatar] = useState('🧑');

  const today = todayStr();
  const currentYear = new Date().getFullYear();
  const currentMonth = today.slice(0, 7);

  const loadAll = async () => {
    const [budget, av, manual, dailyOverride, hiddenIds] = await Promise.all([
      getMonthlyBudget(),
      getProfileAvatar(),
      getManualTransactions(),
      getDailyBudget(),
      getHiddenTransactionIds(),
    ]);
    setMonthlyBudget_(budget);
    setDailyBudgetOverride(dailyOverride);
    setAvatar(av);
    const hidden = new Set(hiddenIds);
    const bankConnected = await checkBankStatus().catch(() => false);
    let plaidTxs: Transaction[] = [];
    if (bankConnected) {
      try {
        const data = await fetchDoorDashTransactions();
        plaidTxs = data.transactions;
      } catch { /* empty */ }
    }
    const merged = [...plaidTxs, ...manual]
      .filter(t => !hidden.has(t.transaction_id))
      .sort((a, b) => b.date.localeCompare(a.date));
    setTransactions(merged);
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, []);

  useFocusEffect(useCallback(() => { loadAll(); }, []));

  const todayTxs      = filterByDate(transactions, today);
  const todaySpent    = sumAmount(todayTxs);
  const dailyBudget   = dailyBudgetOverride ?? (monthlyBudget / 30);
  const dailyProgress = todaySpent / (dailyBudget || 1);
  const dailyRemain   = Math.max(dailyBudget - todaySpent, 0);
  const over          = dailyProgress >= 1;

  const weekTxs   = filterByWeek(transactions);
  const weekSpent = sumAmount(weekTxs);
  const weekChart = groupByWeekChart(transactions);

  const monthTxs   = transactions.filter(t => t.date.startsWith(currentMonth));
  const monthSpent = sumAmount(monthTxs);
  const monthChart = groupByMonthChart(transactions, currentYear);

  const yearTxs   = filterByYear(transactions, currentYear);
  const yearSpent = sumAmount(yearTxs);
  const recentTxs = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  function renderChart(labels: string[], values: number[]) {
    if (!values.length || values.every(v => v === 0))
      return <Text style={s.empty}>No data for this period</Text>;
    return (
      <BarChart data={{ labels, datasets: [{ data: values }] }}
        width={CHART_W} height={180} chartConfig={CHART_CONFIG}
        style={s.chart} fromZero showValuesOnTopOfBars withInnerLines={false}
        yAxisLabel="$" yAxisSuffix="" />
    );
  }

  const adjustDailyBudget = async (delta: number) => {
    const next = Math.max(5, Math.round(dailyBudget) + delta);
    setDailyBudgetOverride(next);
    await setDailyBudget(next);
  };

  const handleDeleteTransaction = async (id: string, isManual: boolean) => {
    if (isManual) await deleteManualTransaction(id);
    else await hideTransaction(id);
    await loadAll();
  };

  function renderTxRow(t: AnyTransaction) {
    const merchant = getMerchantName(t);
    const emoji = '🍲';
    const isManual = 'isManual' in t && t.isManual;

    const handleOptions = () => {
      Alert.alert(
        merchant,
        `$${t.amount.toFixed(2)} · ${formatDate(t.date)}`,
        [
          {
            text: 'Edit',
            onPress: () => router.push({
              pathname: '/add-order',
              params: {
                editId: t.transaction_id,
                editName: merchant,
                editAmount: String(t.amount),
                editDate: t.date,
                editIsManual: isManual ? '1' : '0',
              },
            } as any),
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => handleDeleteTransaction(t.transaction_id, isManual),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
    };

    return (
      <View key={t.transaction_id} style={s.txRow}>
        <View style={[s.txLogo, isManual && s.txLogoManual]}>
          <Text style={s.txLogoEmoji}>{emoji}</Text>
        </View>
        <View style={s.txInfo}>
          <Text style={s.txName}>{merchant}</Text>
          <Text style={[s.txSub, isManual && s.txSubManual]}>
            {isManual ? '✏️ Added manually' : 'DoorDash Order'}
          </Text>
        </View>
        <View style={s.txRight}>
          <Text style={s.txAmt}>-${t.amount.toFixed(2)}</Text>
          <Text style={s.txDate}>{formatDate(t.date)}</Text>
        </View>
        <TouchableOpacity style={s.txMenu} onPress={handleOptions} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={s.txMenuDots}>···</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function renderMissAnythingCard() {
    return (
      <TouchableOpacity
        style={s.missCard}
        onPress={() => router.push('/add-order')}
        activeOpacity={0.75}
      >
        <Text style={s.missEmoji}>✏️</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.missTitle}>Did we miss anything?</Text>
          <Text style={s.missSub}>Add an order manually</Text>
        </View>
        <Text style={s.missArrow}>›</Text>
      </TouchableOpacity>
    );
  }

  // ─── DAILY ──────────────────────────────────────────────────────────────────
  function renderDaily() {
    const pct       = Math.round(Math.min(dailyProgress, 1) * 100);
    const accent    = over ? COLORS.red : COLORS.primaryDark;
    const cardBg    = over ? '#FFF0F0' : '#EBF5E2';
    const shadowCol = over ? COLORS.red : COLORS.primary;
    const mainEmoji = over ? '😬' : pct >= 80 ? '😅' : '🍲';

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 + insets.bottom }}
      >
        {/* ── Hero claymorphic card ── */}
        <View style={[s.dayCard, { backgroundColor: cardBg, shadowColor: shadowCol }]}>
          <View style={s.dayEmojiRow}>
            <Text style={s.dayMainEmoji}>{mainEmoji}</Text>
            <Text style={s.daySubEmoji}>{over ? '🚨' : '✨'}</Text>
          </View>
          <Text style={[s.dayAmount, { color: accent }]}>${todaySpent.toFixed(2)}</Text>
          <Text style={s.dayAmountSub}>spent today</Text>
          <View style={s.dayProgressBg}>
            <View style={[s.dayProgressFill, {
              width: `${Math.min(dailyProgress * 100, 100)}%` as any,
              backgroundColor: over ? COLORS.red : COLORS.primary,
            }]} />
          </View>
          <Text style={[s.dayProgressLabel, { color: accent }]}>
            {pct}% of daily budget
          </Text>

          {/* Daily budget inline stepper */}
          <View style={s.budgetEditRow}>
            <TouchableOpacity
              style={[s.budgetStepBtn, { borderColor: accent + '40' }]}
              onPress={() => adjustDailyBudget(-5)}
              onLongPress={() => adjustDailyBudget(-25)}
            >
              <Text style={[s.budgetStepTxt, { color: accent }]}>−</Text>
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={[s.budgetLimitAmt, { color: accent }]}>${Math.round(dailyBudget)}</Text>
              <Text style={[s.budgetLimitSub, { color: accent }]}>daily limit</Text>
            </View>
            <TouchableOpacity
              style={[s.budgetStepBtn, { borderColor: accent + '40' }]}
              onPress={() => adjustDailyBudget(5)}
              onLongPress={() => adjustDailyBudget(25)}
            >
              <Text style={[s.budgetStepTxt, { color: accent }]}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Remaining claymorphic card ── */}
        <View style={[s.dayRemainCard, { backgroundColor: cardBg, shadowColor: shadowCol }]}>
          <Text style={s.dayRemainEmoji}>{over ? '🔴' : '💚'}</Text>
          <View>
            <Text style={[s.dayRemainAmount, { color: accent }]}>
              ${over ? '0.00' : dailyRemain.toFixed(2)}
            </Text>
            <Text style={s.dayRemainSub}>remaining today</Text>
          </View>
        </View>

        {/* ── Tip card ── */}
        <View style={s.tipCard}>
          <View style={{ flex: 1 }}>
            <Text style={s.tipTitle}>{over ? '⚠️ Over budget' : '🎯 Great job!'}</Text>
            <Text style={s.tipBody}>
              {over
                ? "You've exceeded your daily limit."
                : "You're under budget. Keep it up and save more."}
            </Text>
          </View>
          <Text style={s.tipArrow}>›</Text>
        </View>

        {todayTxs.length > 0 && (
          <View style={[s.section, { marginTop: 4 }]}>
            <Text style={s.sectionTitle}>Today's orders</Text>
            {todayTxs.map(renderTxRow)}
          </View>
        )}

        {renderMissAnythingCard()}
      </ScrollView>
    );
  }

  // ─── WEEKLY ─────────────────────────────────────────────────────────────────
  function renderWeekly() {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}>
        <View style={s.card}>
          <Text style={s.cardLabel}>Spent this week</Text>
          <Text style={s.cardAmount}>${weekSpent.toFixed(2)}</Text>
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>Last 7 days</Text>
          {renderChart(weekChart.labels, weekChart.values)}
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>This week's orders</Text>
          {weekTxs.length === 0
            ? <Text style={s.empty}>No orders this week</Text>
            : [...weekTxs].sort((a, b) => b.date.localeCompare(a.date)).map(renderTxRow)}
        </View>
      </ScrollView>
    );
  }

  // ─── MONTHLY ────────────────────────────────────────────────────────────────
  function renderMonthly() {
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}>
        <View style={s.statRow}>
          <View style={[s.statCard, { marginRight: 6 }]}>
            <Text style={s.statLabel}>Spent</Text>
            <Text style={s.statAmount}>${monthSpent.toFixed(0)}</Text>
          </View>
          <View style={[s.statCard, { marginLeft: 6 }]}>
            <Text style={s.statLabel}>Limit</Text>
            <Text style={s.statAmount}>${monthlyBudget.toFixed(0)}</Text>
          </View>
        </View>
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Analytics</Text>
            <View style={s.yearPill}><Text style={s.yearPillTxt}>Year – {currentYear} ∨</Text></View>
          </View>
          {renderChart(monthChart.labels, monthChart.values)}
        </View>
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Transactions</Text>
            <TouchableOpacity onPress={() => router.push('/streak')}>
              <Text style={s.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {recentTxs.length === 0
            ? <Text style={s.empty}>No transactions</Text>
            : recentTxs.map(renderTxRow)}
        </View>
      </ScrollView>
    );
  }

  // ─── YEARLY ─────────────────────────────────────────────────────────────────
  function renderYearly() {
    const yc = groupByMonthChart(transactions, currentYear);
    return (
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}>
        <View style={s.card}>
          <Text style={s.cardLabel}>Spent in {currentYear}</Text>
          <Text style={s.cardAmount}>${yearSpent.toFixed(2)}</Text>
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>Monthly breakdown</Text>
          {renderChart(yc.labels, yc.values)}
        </View>
        <View style={s.section}>
          <Text style={s.sectionTitle}>All orders this year</Text>
          {yearTxs.length === 0
            ? <Text style={s.empty}>No orders this year</Text>
            : [...yearTxs].sort((a, b) => b.date.localeCompare(a.date)).map(renderTxRow)}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>

      {/* ── Header ── */}
      <View style={s.header}>
        <TouchableOpacity style={s.avatarCircle} onPress={() => router.push('/profile')}>
          <Text style={{ fontSize: 22 }}>{avatar}</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Home</Text>
        <View style={{ width: 46 }} />
      </View>

      {/* ── Tab bar ── */}
      <View style={s.tabBar}>
        {TABS.map((t, i) => {
          const active = tab === t;
          return (
            <React.Fragment key={t}>
              <TouchableOpacity
                style={[s.tabPill, active && s.tabPillActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[s.tabText, active && s.tabTextActive]}>{t}</Text>
              </TouchableOpacity>
              {i < TABS.length - 1 && !active && <View style={s.tabSep} />}
            </React.Fragment>
          );
        })}
      </View>

      {/* ── Content ── */}
      {loading ? (
        <View style={s.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        tab === 'Daily'   ? renderDaily() :
        tab === 'Weekly'  ? renderWeekly() :
        tab === 'Monthly' ? renderMonthly() :
                            renderYearly()
      )}

      {/* ── FAB: Add order ── */}
      {!loading && (
        <TouchableOpacity
          style={[s.fab, { bottom: 24 + insets.bottom }]}
          onPress={() => router.push('/add-order')}
          activeOpacity={0.85}
        >
          <Text style={s.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: '#fff' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Header
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff' },
  avatarCircle: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 10, elevation: 4 },
  headerTitle:  { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -0.3 },

  // Tab bar
  tabBar:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 0, borderRadius: 30, borderWidth: 1, borderColor: '#E0E0E0', paddingVertical: 4, paddingHorizontal: 4 },
  tabPill:       { flex: 1, paddingVertical: 9, paddingHorizontal: 4, borderRadius: 24, alignItems: 'center' },
  tabPillActive: { backgroundColor: COLORS.primary },
  tabText:       { fontSize: 14, fontWeight: '500', color: COLORS.textSecondary },
  tabTextActive: { color: '#fff', fontWeight: '600' },
  tabSep:        { width: 1, height: 18, backgroundColor: '#D8D8D8' },

  // ── Daily claymorphic cards ──────────────────────────────────────────────────
  dayCard:         { marginHorizontal: 16, marginTop: 16, borderRadius: 28, padding: 24, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.22, shadowRadius: 24, elevation: 10, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.85)' },
  dayEmojiRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  dayMainEmoji:    { fontSize: 52 },
  daySubEmoji:     { fontSize: 32 },
  dayAmount:       { fontSize: 58, fontWeight: '800', letterSpacing: -2, marginBottom: 4 },
  dayAmountSub:    { fontSize: 15, color: COLORS.textSecondary, fontWeight: '500', marginBottom: 20 },
  dayProgressBg:   { width: '100%', height: 14, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 10, overflow: 'hidden', marginBottom: 10 },
  dayProgressFill: { height: 14, borderRadius: 10 },
  dayProgressLabel:{ fontSize: 13, fontWeight: '500', textAlign: 'center' },

  dayRemainCard:   { marginHorizontal: 16, marginTop: 12, borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 18, elevation: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.85)' },
  dayRemainEmoji:  { fontSize: 32 },
  dayRemainAmount: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  dayRemainSub:    { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },

  // Tip card
  tipCard:  { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, ...CARD_SHADOW },
  tipTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 3 },
  tipBody:  { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  tipArrow: { fontSize: 28, color: COLORS.textMuted, fontWeight: '300' },

  // ── Weekly / Monthly / Yearly (white bg) ──────────────────────────────────
  card:       { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 24, padding: 20, ...CARD_SHADOW },
  cardLabel:  { fontSize: 14, color: COLORS.textSecondary, marginBottom: 4 },
  cardAmount: { fontSize: 40, fontWeight: '800', color: COLORS.textPrimary },

  statRow:    { flexDirection: 'row', marginHorizontal: 16, marginTop: 16 },
  statCard:   { flex: 1, backgroundColor: '#fff', borderRadius: 24, padding: 16, ...CARD_SHADOW },
  statLabel:  { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  statAmount: { fontSize: 26, fontWeight: '800', color: COLORS.textPrimary },

  section:      { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 24, padding: 16, ...CARD_SHADOW },
  sectionRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 12 },
  viewAll:      { fontSize: 14, color: COLORS.primary, fontWeight: '600' },
  yearPill:     { backgroundColor: COLORS.primaryLight, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  yearPillTxt:  { fontSize: 13, color: COLORS.primaryDark, fontWeight: '600' },

  chart: { borderRadius: 12, marginTop: -8 },
  empty: { color: COLORS.textMuted, fontSize: 14, textAlign: 'center', paddingVertical: 20 },

  // Transaction rows — emoji logo
  txRow:       { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: COLORS.separator },
  txLogo:      { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 10, elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  txLogoEmoji:  { fontSize: 22 },
  txLogoManual: { backgroundColor: '#FFF3E0', borderColor: '#FFB74D' },
  txInfo:       { flex: 1 },
  txName:       { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  txSub:        { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txSubManual:  { color: COLORS.orange },
  txRight:      { alignItems: 'flex-end' },
  txAmt:        { fontSize: 15, fontWeight: '700', color: COLORS.red },
  txDate:       { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  // "Did we miss anything?" card
  missCard:  { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, marginBottom: 8, borderRadius: 22, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, ...CARD_SHADOW, borderWidth: 1.5, borderColor: COLORS.primaryLight },
  missEmoji: { fontSize: 26 },
  missTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  missSub:   { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  missArrow: { fontSize: 24, color: COLORS.textMuted, fontWeight: '300' },

  // FAB
  fab:     { position: 'absolute', alignSelf: 'center', width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 10, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  fabText: { fontSize: 28, color: '#fff', fontWeight: '300', lineHeight: 34 },

  // Daily budget stepper (inside hero card)
  budgetEditRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginTop: 14 },
  budgetStepBtn:  { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.07)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  budgetStepTxt:  { fontSize: 22, fontWeight: '400', lineHeight: 28 },
  budgetLimitAmt: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  budgetLimitSub: { fontSize: 11, fontWeight: '500', opacity: 0.65, marginTop: 2 },

  // Transaction ··· menu button
  txMenu:     { paddingLeft: 10, paddingVertical: 4, justifyContent: 'center', alignItems: 'center' },
  txMenuDots: { fontSize: 18, color: COLORS.textMuted, fontWeight: '700', letterSpacing: 2 },
});
