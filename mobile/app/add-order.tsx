import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import { addManualTransaction, updateManualTransaction, hideTransaction } from '../services/storage';

function todayStr() { return new Date().toISOString().split('T')[0]; }

function shiftDate(dateStr: string, delta: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  return d.toISOString().split('T')[0];
}

function formatDisplayDate(s: string) {
  const today = todayStr();
  const yesterday = shiftDate(today, -1);
  if (s === today) return 'Today';
  if (s === yesterday) return 'Yesterday';
  return new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AddOrderScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    editId?: string;
    editName?: string;
    editAmount?: string;
    editDate?: string;
    editIsManual?: string;
  }>();

  const isEditMode = !!params.editId;
  const editingPlaid = params.editIsManual === '0';

  const [name, setName] = useState(params.editName ?? '');
  const [amount, setAmount] = useState(params.editAmount ?? '');
  const [date, setDate] = useState(params.editDate ?? todayStr());
  const [saving, setSaving] = useState(false);

  const adjustDate = (delta: number) => {
    const next = shiftDate(date, delta);
    if (next <= todayStr()) setDate(next);
  };

  const handleAdd = async () => {
    const trimmed = name.trim();
    const amt = parseFloat(amount);
    if (!trimmed) {
      Alert.alert('Name required', 'Enter a restaurant or food name.');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid dollar amount.');
      return;
    }
    setSaving(true);
    const payload = {
      name: trimmed,
      merchant_name: trimmed,
      amount: parseFloat(amt.toFixed(2)),
      date,
    };
    if (isEditMode) {
      if (!editingPlaid) {
        await updateManualTransaction(params.editId!, payload);
      } else {
        await hideTransaction(params.editId!);
        await addManualTransaction(payload);
      }
    } else {
      await addManualTransaction(payload);
    }
    setSaving(false);
    router.back();
  };

  const atToday = date === todayStr();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.root, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{isEditMode ? 'Edit Order' : 'Did we miss anything?'}</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 20, paddingBottom: 48 + insets.bottom }}
        >
          <Text style={styles.subtitle}>
            {isEditMode
              ? editingPlaid
                ? 'Editing a bank transaction saves a local override.'
                : 'Update this manually added order.'
              : "Add an order that wasn't captured automatically by your bank."}
          </Text>

          {/* Restaurant name */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Restaurant or food</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Sweetgreen, local pizza…"
              placeholderTextColor={COLORS.textMuted}
              returnKeyType="next"
              autoFocus
            />
          </View>

          {/* Amount */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Amount spent</Text>
            <View style={styles.amountRow}>
              <Text style={styles.dollarSign}>$</Text>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="decimal-pad"
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Date selector */}
          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Date of order</Text>
            <View style={styles.dateStepper}>
              <TouchableOpacity style={styles.dateArrowBtn} onPress={() => adjustDate(-1)}>
                <Text style={styles.dateArrowText}>‹</Text>
              </TouchableOpacity>
              <Text style={styles.dateDisplay}>{formatDisplayDate(date)}</Text>
              <TouchableOpacity
                style={[styles.dateArrowBtn, atToday && styles.dateArrowDisabled]}
                onPress={() => adjustDate(1)}
                disabled={atToday}
              >
                <Text style={[styles.dateArrowText, atToday && styles.dateArrowTextDim]}>›</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Add button */}
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd} disabled={saving}>
            <Text style={styles.addBtnText}>
              {saving ? (isEditMode ? 'Saving…' : 'Adding…') : isEditMode ? 'Save Changes' : '+ Add Order'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.note}>
            Manual orders count toward your spending totals and charts just like Plaid transactions.
          </Text>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: '#F2F2F7' },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, backgroundColor: '#F2F2F7', borderBottomWidth: 1, borderBottomColor: COLORS.separator },
  closeBtn:     { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  closeText:    { fontSize: 16, color: COLORS.textPrimary, fontWeight: '600' },
  headerTitle:  { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  subtitle:     { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24, lineHeight: 20 },

  card:         { backgroundColor: '#fff', borderRadius: 22, padding: 18, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.08, shadowRadius: 14, elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.9)' },
  fieldLabel:   { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 12 },
  amountRow:    { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dollarSign:   { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary },
  input:        { fontSize: 20, color: COLORS.textPrimary, fontWeight: '600', paddingVertical: 2 },

  dateStepper:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dateArrowBtn:         { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 3 },
  dateArrowDisabled:    { backgroundColor: '#EBEBEB', shadowOpacity: 0 },
  dateArrowText:        { fontSize: 28, color: COLORS.primaryDark, fontWeight: '500', lineHeight: 34 },
  dateArrowTextDim:     { color: COLORS.textMuted },
  dateDisplay:          { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },

  addBtn:     { backgroundColor: COLORS.primary, borderRadius: 22, paddingVertical: 18, alignItems: 'center', marginTop: 8, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 18, elevation: 8, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)' },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 17 },
  note:       { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 16, lineHeight: 18 },
});
