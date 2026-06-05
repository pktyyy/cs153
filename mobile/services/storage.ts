import AsyncStorage from '@react-native-async-storage/async-storage';

const K = {
  ACTIVE_PET:            '@tracker/active_pet',
  UNLOCKED_PETS:         '@tracker/unlocked_pets',
  MONTHLY_BUDGET:        '@tracker/monthly_budget',
  COMPLETED_CHALLENGES:  '@tracker/completed_challenges',
  PROFILE_AVATAR:        '@tracker/profile_avatar',
  MANUAL_TRANSACTIONS:   '@tracker/manual_transactions',
  DAILY_BUDGET:          '@tracker/daily_budget',
  HIDDEN_TRANSACTIONS:   '@tracker/hidden_transactions',
  LOCAL_PROFILE:         '@tracker/local_profile',
  LINKED_BANK_NAME:      '@tracker/linked_bank_name',
};

export async function getActivePet(): Promise<string> {
  return (await AsyncStorage.getItem(K.ACTIVE_PET)) ?? 'fox';
}
export async function setActivePet(id: string) {
  await AsyncStorage.setItem(K.ACTIVE_PET, id);
}

export async function getUnlockedPets(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(K.UNLOCKED_PETS);
  return raw ? JSON.parse(raw) : ['fox'];
}
export async function unlockPet(id: string) {
  const cur = await getUnlockedPets();
  if (!cur.includes(id)) await AsyncStorage.setItem(K.UNLOCKED_PETS, JSON.stringify([...cur, id]));
}

export async function getMonthlyBudget(): Promise<number> {
  const raw = await AsyncStorage.getItem(K.MONTHLY_BUDGET);
  return raw ? Number(raw) : 200;
}
export async function setMonthlyBudget(n: number) {
  await AsyncStorage.setItem(K.MONTHLY_BUDGET, String(n));
}

export async function getCompletedChallenges(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(K.COMPLETED_CHALLENGES);
  return raw ? JSON.parse(raw) : [];
}
export async function completeChallenge(id: string) {
  const cur = await getCompletedChallenges();
  if (!cur.includes(id)) await AsyncStorage.setItem(K.COMPLETED_CHALLENGES, JSON.stringify([...cur, id]));
}

export async function getProfileAvatar(): Promise<string> {
  return (await AsyncStorage.getItem(K.PROFILE_AVATAR)) ?? '🧑';
}
export async function setProfileAvatar(avatar: string) {
  await AsyncStorage.setItem(K.PROFILE_AVATAR, avatar);
}

export interface ManualTransaction {
  transaction_id: string;
  name: string;
  merchant_name: string;
  amount: number;
  date: string;
  isManual: true;
}

export async function getManualTransactions(): Promise<ManualTransaction[]> {
  const raw = await AsyncStorage.getItem(K.MANUAL_TRANSACTIONS);
  return raw ? JSON.parse(raw) : [];
}

export async function addManualTransaction(
  tx: Pick<ManualTransaction, 'name' | 'merchant_name' | 'amount' | 'date'>,
): Promise<void> {
  const existing = await getManualTransactions();
  const id = `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  await AsyncStorage.setItem(
    K.MANUAL_TRANSACTIONS,
    JSON.stringify([...existing, { ...tx, transaction_id: id, isManual: true as const }]),
  );
}

export async function deleteManualTransaction(id: string): Promise<void> {
  const existing = await getManualTransactions();
  await AsyncStorage.setItem(
    K.MANUAL_TRANSACTIONS,
    JSON.stringify(existing.filter(t => t.transaction_id !== id)),
  );
}

export async function updateManualTransaction(
  id: string,
  updates: Pick<ManualTransaction, 'name' | 'merchant_name' | 'amount' | 'date'>,
): Promise<void> {
  const existing = await getManualTransactions();
  await AsyncStorage.setItem(
    K.MANUAL_TRANSACTIONS,
    JSON.stringify(existing.map(t => t.transaction_id === id ? { ...t, ...updates } : t)),
  );
}

export async function getDailyBudget(): Promise<number | null> {
  const raw = await AsyncStorage.getItem(K.DAILY_BUDGET);
  return raw ? Number(raw) : null;
}
export async function setDailyBudget(n: number): Promise<void> {
  await AsyncStorage.setItem(K.DAILY_BUDGET, String(n));
}

export async function getHiddenTransactionIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(K.HIDDEN_TRANSACTIONS);
  return raw ? JSON.parse(raw) : [];
}
export async function hideTransaction(id: string): Promise<void> {
  const existing = await getHiddenTransactionIds();
  if (!existing.includes(id)) {
    await AsyncStorage.setItem(K.HIDDEN_TRANSACTIONS, JSON.stringify([...existing, id]));
  }
}

export interface LocalProfile {
  name: string;
  email: string;
  avatar: string;
}
export async function getLocalProfile(): Promise<LocalProfile> {
  const raw = await AsyncStorage.getItem(K.LOCAL_PROFILE);
  return raw ? JSON.parse(raw) : { name: '', email: '', avatar: '🧑' };
}
export async function setLocalProfile(p: LocalProfile): Promise<void> {
  await AsyncStorage.setItem(K.LOCAL_PROFILE, JSON.stringify(p));
}

export async function getLinkedBankName(): Promise<string | null> {
  return AsyncStorage.getItem(K.LINKED_BANK_NAME);
}
export async function setLinkedBankName(name: string): Promise<void> {
  await AsyncStorage.setItem(K.LINKED_BANK_NAME, name);
}
