export interface Challenge {
  id: string;
  title: string;
  description: string;
  days: number;
  color: string;
  unlocksPetId: string;
}

export const CHALLENGES: Challenge[] = [
  { id: 'no_spend_7',     title: '7-Day No-Spend',          description: 'Go 7 consecutive days without placing a DoorDash order.',          days: 7,  color: '#5B4A8A', unlocksPetId: 'bear' },
  { id: 'under_30_week',  title: 'Stay Under $30 This Week', description: 'Keep your total DoorDash spending under $30 for a full week.',       days: 7,  color: '#2E7D32', unlocksPetId: 'platypus' },
  { id: 'no_late_orders', title: 'No Late-Night Orders',     description: 'No DoorDash orders after 10 PM for 5 consecutive days.',            days: 5,  color: '#B71C1C', unlocksPetId: 'sloth' },
  { id: 'cook_10_days',   title: 'No Orders — 10 Days',     description: 'Skip DoorDash entirely for 10 days straight.',                      days: 10, color: '#1565C0', unlocksPetId: 'trex' },
  { id: 'save_50',        title: 'Save $50 This Month',      description: "Spend $50 less than last month's DoorDash total.",                  days: 30, color: '#E65100', unlocksPetId: 'cheetah' },
  { id: 'under_15_daily', title: 'Under $15/Day — 7 Days',  description: "Keep each day's DoorDash spending under $15 for a week.",           days: 7,  color: '#6A1B9A', unlocksPetId: 'capuchin' },
  { id: 'streak_30',      title: '30-Day Budget Streak',     description: 'Stay under your daily budget pace for 30 consecutive days.',        days: 30, color: '#006064', unlocksPetId: 'llama' },
  { id: 'all_complete',   title: 'Complete All Challenges',  description: 'Finish every challenge in the app to unlock this rare companion.',  days: 0,  color: '#263238', unlocksPetId: 'okapi' },
];
