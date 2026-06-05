export interface Pet {
  id: string;
  emoji: string;
  name: string;
  ringColor: string;
  challengeId: string | null;
  tagline: string;
}

export const PETS: Pet[] = [
  { id: 'fox',      emoji: '🦊', name: 'Foxy',     ringColor: '#FF9500', challengeId: null,            tagline: 'Your loyal starter' },
  { id: 'bear',     emoji: '🐻', name: 'Bruno',    ringColor: '#8B5E3C', challengeId: 'no_spend_7',    tagline: '7 days without ordering' },
  { id: 'sloth',    emoji: '🦥', name: 'Slow',     ringColor: '#7B9E6B', challengeId: 'no_late_orders',tagline: 'No late-night orders × 5 days' },
  { id: 'trex',     emoji: '🦖', name: 'Rex',      ringColor: '#4CAF50', challengeId: 'cook_10_days',  tagline: 'No DoorDash for 10 days' },
  { id: 'cheetah',  emoji: '🐆', name: 'Blaze',    ringColor: '#FF6B35', challengeId: 'save_50',       tagline: 'Saved $50 in a single month' },
  { id: 'platypus', emoji: '🦆', name: 'Perry',    ringColor: '#9C27B0', challengeId: 'under_30_week', tagline: 'Under $30/week for a month' },
  { id: 'capuchin', emoji: '🐒', name: 'Monk',     ringColor: '#C17F24', challengeId: 'under_15_daily',tagline: 'Under $15/day × 7 days' },
  { id: 'llama',    emoji: '🦙', name: 'Llambo',   ringColor: '#E91E63', challengeId: 'streak_30',     tagline: '30-day budget streak' },
  { id: 'okapi',    emoji: '🦓', name: 'Rara',     ringColor: '#795548', challengeId: 'all_complete',  tagline: 'Complete every challenge — rare!' },
];
