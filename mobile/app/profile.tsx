import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { updateProfile, checkBankStatus } from '../services/api';
import { setProfileAvatar, getLocalProfile, setLocalProfile, getLinkedBankName } from '../services/storage';

const AVATAR_EMOJIS = ['🧑', '👩', '👨', '🧒', '🧓', '🧑‍💻', '👩‍💻', '🧑‍🍳', '🧑‍🎤'];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatarState] = useState('🧑');
  const [bankConnected, setBankConnected] = useState(false);
  const [linkedBankName, setLinkedBankName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load from local storage immediately (always works, no backend needed)
    Promise.all([
      getLocalProfile(),
      checkBankStatus().catch(() => false),
      getLinkedBankName(),
    ]).then(([profile, connected, bankName]) => {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setAvatarState(profile.avatar || '🧑');
      setBankConnected(connected as boolean);
      setLinkedBankName(bankName);
      setLoading(false);
    });
  }, []);

  const pickAvatar = async (emoji: string) => {
    setAvatarState(emoji);
    await setProfileAvatar(emoji);
    await setLocalProfile({ name, email, avatar: emoji });
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    setSaving(true);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    // Always save locally — works without backend
    await setLocalProfile({ name: trimmedName, email: trimmedEmail, avatar });
    await setProfileAvatar(avatar);
    // Sync to backend if reachable (non-blocking, silent fail)
    updateProfile({ name: trimmedName, email: trimmedEmail, avatar }).catch(() => {});
    Alert.alert('Saved', 'Profile updated successfully.');
    setSaving(false);
  };

  if (loading) {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.root, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity onPress={handleSave} disabled={saving}>
            <Text style={styles.saveLabel}>{saving ? 'Saving…' : 'Save'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 48 + insets.bottom }}
        >
          {/* Avatar picker */}
          <View style={styles.avatarSection}>
            <View style={styles.bigAvatar}>
              <Text style={styles.bigAvatarEmoji}>{avatar}</Text>
            </View>
            <Text style={styles.avatarHint}>Tap to change avatar</Text>
            <View style={styles.emojiRow}>
              {AVATAR_EMOJIS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiOption, avatar === e && styles.emojiOptionActive]}
                  onPress={() => pickAvatar(e)}
                >
                  <Text style={styles.emojiOptionText}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Personal info card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Personal Info</Text>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={COLORS.textMuted}
                returnKeyType="next"
              />
            </View>
            <View style={[styles.field, styles.fieldBorder]}>
              <Text style={styles.fieldLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleSave}
              />
            </View>
          </View>

          {/* Bank connection card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Bank Account</Text>
            {bankConnected ? (
              <>
                <View style={styles.bankRow}>
                  <Text style={styles.bankEmoji}>🏦</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bankLabel}>{linkedBankName ?? 'Bank connected'} ✅</Text>
                    <Text style={styles.bankSub}>Syncing via Plaid</Text>
                  </View>
                </View>
                <TouchableOpacity style={[styles.bankBtn, styles.bankBtnConnected]} onPress={() => router.push('/link-bank')}>
                  <Text style={styles.bankBtnTextConnected}>🔄  Reconnect Bank</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.bankRow}>
                  <Text style={styles.bankEmoji}>🔗</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bankLabel}>No bank linked</Text>
                    <Text style={styles.bankSub}>Connect your bank to auto-track DoorDash spending.</Text>
                  </View>
                </View>
                <TouchableOpacity style={styles.bankBtn} onPress={() => router.push('/link-bank')}>
                  <Text style={styles.bankBtnText}>🏦  Connect Bank</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Sign out */}
          <TouchableOpacity
            style={styles.signOutBtn}
            onPress={() => Alert.alert('Sign Out', 'Sign out will be available in a future update.')}
          >
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#F2F2F7' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#F2F2F7', borderBottomWidth: 1, borderBottomColor: COLORS.separator },
  backBtn:     { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  backArrow:   { fontSize: 26, color: COLORS.textPrimary, fontWeight: '300', lineHeight: 30 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  saveLabel:   { fontSize: 15, color: COLORS.primary, fontWeight: '700' },

  // Avatar section
  avatarSection:     { alignItems: 'center', paddingVertical: 28 },
  bigAvatar:         { width: 100, height: 100, borderRadius: 50, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 10, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,0.9)' },
  bigAvatarEmoji:    { fontSize: 52 },
  avatarHint:        { fontSize: 13, color: COLORS.textMuted, marginBottom: 14 },
  emojiRow:          { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  emojiOption:       { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  emojiOptionActive: { backgroundColor: COLORS.primaryLight, borderWidth: 2, borderColor: COLORS.primary },
  emojiOptionText:   { fontSize: 26 },

  // Info card
  card:        { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 16, borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 18, elevation: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  cardTitle:   { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 14 },
  field:       { paddingVertical: 10 },
  fieldBorder: { borderTopWidth: 1, borderTopColor: COLORS.separator },
  fieldLabel:  { fontSize: 12, color: COLORS.textMuted, fontWeight: '600', marginBottom: 4 },
  input:       { fontSize: 16, color: COLORS.textPrimary, fontWeight: '500', paddingVertical: 4 },

  // Bank
  bankRow:              { flexDirection: 'row', alignItems: 'flex-start', gap: 14, marginBottom: 16 },
  bankEmoji:            { fontSize: 32, marginTop: 2 },
  bankLabel:            { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 3 },
  bankSub:              { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  bankBtn:              { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 14, alignItems: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 14, elevation: 6 },
  bankBtnConnected:     { backgroundColor: COLORS.primaryLight },
  bankBtnText:          { color: '#fff', fontWeight: '700', fontSize: 15 },
  bankBtnTextConnected: { color: COLORS.primaryDark, fontWeight: '700', fontSize: 15 },

  signOutBtn:  { marginHorizontal: 16, marginBottom: 8, borderRadius: 16, paddingVertical: 14, alignItems: 'center', backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 3 },
  signOutText: { fontSize: 15, color: COLORS.red, fontWeight: '600' },
});
