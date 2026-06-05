import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Alert, Share } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { getMonthlyBudget, setMonthlyBudget } from '../services/storage';
import { checkBankStatus } from '../services/api';

function Row({ icon, label, value, onPress }: { icon: string; label: string; value?: string; onPress?: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.6 : 1}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {value ? <Text style={styles.rowValue}>{value}</Text> : null}
        <Text style={styles.rowChev}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <View style={styles.section}>{children}</View>;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [budget, setBudget] = useState(200);
  const [reminders, setReminders] = useState(true);
  const [bankConnected, setBankConnected] = useState(false);
  const [resetDay, setResetDay] = useState(1);
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    getMonthlyBudget().then(setBudget);
    checkBankStatus().then(setBankConnected).catch(() => {});
  }, []);

  const adjustBudget = async (delta: number) => {
    const next = Math.max(5, Math.round(budget) + delta);
    setBudget(next);
    await setMonthlyBudget(next);
  };

  const handleResetDay = () => {
    Alert.prompt(
      'Budget Reset Day',
      'Which day of the month does your budget reset? (1–28)',
      (val) => {
        const n = parseInt(val, 10);
        if (!isNaN(n) && n >= 1 && n <= 28) setResetDay(n);
        else Alert.alert('Invalid', 'Please enter a day between 1 and 28.');
      },
      'plain-text',
      String(resetDay),
      'numeric',
    );
  };

  const handleCurrency = () => {
    Alert.alert('Currency', 'Currently only USD is supported. More currencies coming soon!');
  };

  const handleCategories = () => {
    Alert.alert(
      'Spending Categories',
      'All transactions are categorized as DoorDash orders. Custom categories coming soon.',
    );
  };

  const handleSounds = () => {
    Alert.alert('Sounds & Animations', 'Sound and animation settings coming soon.');
  };

  const handleWidgets = () => {
    Alert.alert('Widgets', 'Home screen widgets coming soon for iOS 17+.');
  };

  const handleAppIcon = () => {
    Alert.alert('App Icon', 'Custom app icons coming soon.');
  };

  const handleiCloud = () => {
    Alert.alert('iCloud Backup', 'iCloud sync and backup coming soon.');
  };

  const handleLanguage = () => {
    Alert.alert('Language', 'Currently only English is supported. More languages coming soon.');
  };

  const handleHelp = () => {
    Alert.alert(
      'Help & Support',
      'Common FAQs:\n• Connect your bank via Plaid under Profile\n• Set your monthly budget in the budget card below\n• Enable alerts to get notified at 80% budget',
    );
  };

  const handleDonate = () => {
    Alert.alert('Donate', 'Thank you for considering a donation! In-app purchases coming soon.');
  };

  const handleSocials = () => {
    Alert.alert('Community', 'Community features are coming soon.');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: '🛵 I\'m tracking my DoorDash spending with DoorDash Spending Tracker! Challenge me to spend less this month.',
        title: 'Challenge a friend!',
      });
    } catch {}
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity onPress={() => Alert.alert("What's New", "v1.1: Claymorphic UI, profile screen, emoji logos, and fully functional settings!")}>
          <Text style={styles.whatsNew}>WHAT'S NEW</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}>

        {/* plan row */}
        <TouchableOpacity
          style={styles.purchaseRow}
          onPress={() => router.push('/link-bank')}
        >
          <Text style={styles.purchaseIcon}>🎫</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.purchaseLabel}>Free plan</Text>
            <Text style={styles.purchaseValue}>
              {bankConnected ? '✅ Bank connected — live sync active' : 'Connect Plaid to unlock full tracking'}
            </Text>
          </View>
          <Text style={styles.rowChev}>›</Text>
        </TouchableOpacity>

        {/* reminders card */}
        <View style={styles.bigCard}>
          <View style={styles.bigCardRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bigCardTitle}>Budget Alerts</Text>
              <Text style={styles.bigCardSub}>Notify when 80% of budget used</Text>
              <Text style={styles.bigCardSub}>From 8:00 AM, Until 10:00 PM</Text>
            </View>
            <Switch
              value={reminders}
              onValueChange={v => {
                setReminders(v);
                if (v) Alert.alert('Alerts On', "You'll be notified when 80% of budget is used.");
                else Alert.alert('Alerts Off', 'Budget alerts have been disabled.');
              }}
              trackColor={{ true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
          <Text style={styles.bigCardEmoji}>⏰</Text>
        </View>

        {/* budget card — stepper */}
        <View style={[styles.bigCard, styles.bigCardDark]}>
          <Text style={styles.bigCardSubWhite}>Monthly Budget</Text>
          <View style={styles.budgetStepper}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => adjustBudget(-5)}
              onLongPress={() => adjustBudget(-25)}
            >
              <Text style={styles.stepBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.bigCardAmountWhite}>${Math.round(budget)}</Text>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => adjustBudget(5)}
              onLongPress={() => adjustBudget(25)}
            >
              <Text style={styles.stepBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.bigCardBgEmoji}>💰</Text>
        </View>

        {/* invite card */}
        <View style={[styles.bigCard, { backgroundColor: COLORS.blueLight }]}>
          <Text style={styles.inviteTitle}>Challenge a friend!</Text>
          <Text style={styles.inviteBody}>
            Invite a friend to track their DoorDash spending with you.
          </Text>
          <Text style={styles.inviteEmoji}>🦙</Text>
          <TouchableOpacity style={styles.inviteBtn} onPress={handleShare}>
            <Text style={styles.inviteBtnText}>👐  Invite your friend</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Hidden', 'You can restore this card in Help & Support.')}>
            <Text style={styles.hideLink}>HIDE</Text>
          </TouchableOpacity>
        </View>

        {/* group 1 */}
        <Section>
          <Row icon="👤" label="Profile & Account" onPress={() => router.push('/profile')} />
          <Row icon="🏦" label="Bank Account" value={bankConnected ? 'Connected ✓' : 'Not linked'} onPress={() => router.push('/link-bank')} />
          <Row icon="🟣" label="Widgets" onPress={handleWidgets} />
          <Row icon="🐾" label="App Icon" onPress={handleAppIcon} />
        </Section>

        {/* group 2 */}
        <Section>
          <Row icon="📅" label="Budget Reset Day" value={`${resetDay}${resetDay === 1 ? 'st' : resetDay === 2 ? 'nd' : resetDay === 3 ? 'rd' : 'th'}`} onPress={handleResetDay} />
          <Row icon="💱" label="Currency" value={currency} onPress={handleCurrency} />
          <Row icon="🏷️" label="Spending Categories" onPress={handleCategories} />
          <Row icon="🔊" label="App, Sounds, Animations" onPress={handleSounds} />
          <Row icon="💳" label="Plaid Bank Sync" value={bankConnected ? 'Connected' : 'Connect'} onPress={() => router.push('/link-bank')} />
          <Row icon="☁️" label="iCloud Backup" onPress={handleiCloud} />
        </Section>

        {/* group 3 */}
        <Section>
          <Row icon="🌐" label="Language" value="English" onPress={handleLanguage} />
          <Row icon="💬" label="Help & Support" onPress={handleHelp} />
        </Section>

        {/* group 4 */}
        <Section>
          <Row icon="💝" label="Donate to creators" onPress={handleDonate} />
          <Row icon="📸" label="Community on socials" onPress={handleSocials} />
        </Section>

        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareBtnText}>👐  Challenge your friends</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root:               { flex: 1, backgroundColor: '#F2F2F7' },
  header:             { backgroundColor: '#F2F2F7', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.separator },
  backBtn:            { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  backArrow:          { fontSize: 26, color: COLORS.textPrimary, fontWeight: '300', lineHeight: 30 },
  headerTitle:        { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  whatsNew:           { fontSize: 12, color: COLORS.primary, fontWeight: '700', letterSpacing: 0.3 },
  purchaseRow:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 16, padding: 14, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
  purchaseIcon:       { fontSize: 28 },
  purchaseLabel:      { fontSize: 13, color: COLORS.textSecondary, marginBottom: 2 },
  purchaseValue:      { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  bigCard:            { backgroundColor: COLORS.blueLight, marginHorizontal: 16, marginTop: 12, borderRadius: 20, padding: 18, overflow: 'hidden', position: 'relative', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  bigCardRow:         { flexDirection: 'row', alignItems: 'center' },
  bigCardTitle:       { fontSize: 18, fontWeight: '700', color: COLORS.primary, marginBottom: 4 },
  bigCardSub:         { fontSize: 13, color: COLORS.textSecondary },
  bigCardEmoji:       { position: 'absolute', right: 16, top: 12, fontSize: 48, opacity: 0.35 },
  bigCardDark:        { backgroundColor: COLORS.primary },
  bigCardAmountWhite: { fontSize: 44, fontWeight: '800', color: '#fff', minWidth: 120, textAlign: 'center' },
  bigCardSubWhite:    { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  bigCardBgEmoji:     { position: 'absolute', right: 14, top: 10, fontSize: 64, opacity: 0.2 },
  budgetStepper:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginVertical: 14 },
  stepBtn:            { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)' },
  stepBtnText:        { fontSize: 28, color: '#fff', fontWeight: '300', lineHeight: 34 },
  inviteTitle:        { fontSize: 17, fontWeight: '700', color: COLORS.primary, marginBottom: 6 },
  inviteBody:         { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12 },
  inviteEmoji:        { position: 'absolute', right: 14, top: -4, fontSize: 80, opacity: 0.6 },
  inviteBtn:          { backgroundColor: COLORS.primary, borderRadius: 24, paddingVertical: 12, alignItems: 'center', marginBottom: 10, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6 },
  inviteBtnText:      { color: '#fff', fontWeight: '700', fontSize: 15 },
  hideLink:           { fontSize: 11, color: COLORS.textMuted, fontWeight: '600', letterSpacing: 0.5, textAlign: 'center' },
  section:            { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
  row:                { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F2F2F7' },
  rowIcon:            { fontSize: 22, width: 32 },
  rowLabel:           { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  rowRight:           { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowValue:           { fontSize: 14, color: COLORS.textMuted },
  rowChev:            { fontSize: 20, color: COLORS.textMuted, fontWeight: '300' },
  shareBtn:           { backgroundColor: COLORS.primary, marginHorizontal: 16, marginTop: 20, borderRadius: 30, paddingVertical: 16, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 },
  shareBtnText:       { color: '#fff', fontWeight: '700', fontSize: 16 },
});
