import { API_BASE_URL, USER_ID } from '../constants/api';

export interface Transaction {
  transaction_id: string;
  name: string;
  merchant_name: string | null;
  amount: number;
  date: string;
}

export interface MonthSummary {
  month: string;
  total: number;
  count: number;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  totalSpent: number;
  count: number;
  byMonth: MonthSummary[];
  source?: string;
}

export async function createLinkToken(): Promise<string> {
  const res = await fetch(`${API_BASE_URL}/plaid/create_link_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: USER_ID }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create link token');
  return data.link_token;
}

export async function exchangePublicToken(publicToken: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/plaid/exchange_public_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ public_token: publicToken, userId: USER_ID }),
  });
  if (!res.ok) throw new Error('Failed to exchange token');
}

// Fetches live DoorDash transactions from Plaid using the stored access token.
// Requires bank to be connected via linkBank(). Returns 401 if not connected.
export async function fetchDoorDashTransactions(
  startDate?: string,
  endDate?: string,
): Promise<TransactionsResponse> {
  const params = new URLSearchParams({ userId: USER_ID });
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);

  const res = await fetch(`${API_BASE_URL}/transactions?${params}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch transactions');
  return data;
}

export async function checkBankStatus(): Promise<boolean> {
  const res = await fetch(`${API_BASE_URL}/plaid/status?userId=${USER_ID}`);
  const data = await res.json();
  return data.connected === true;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
}

export async function getProfile(): Promise<UserProfile> {
  const res = await fetch(`${API_BASE_URL}/profile?userId=${USER_ID}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch profile');
  return data;
}

export async function updateProfile(profile: Partial<UserProfile>): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...profile, userId: USER_ID }),
  });
  if (!res.ok) throw new Error('Failed to update profile');
}
