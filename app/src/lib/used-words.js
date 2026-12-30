// What somebody opened or used, said the way a person says it (DR-2534).
//
// Darrell 2026-12-29: "Make it make sense for a human, always." The list read "Garage.header.press (89)".

// Friendly names for the raw view ids the usage stream records.
export const VIEW_LABELS = {
  overview: 'Big Picture',
  books: 'Books',
  tvtime: 'TV Time',
  church: 'Church',
  practice: 'Practice',
  library: 'Library',
  games: 'Games',
  voice: 'Voice',
  create: 'Create',
  recipes: 'Recipes',
  markets: 'Markets',
  notes: 'Notes',
  crm: 'CRM',
  relationships: 'Relationships',
  inventory: 'Inventory',
  forecast: 'Forecast',
  rentals: 'Rentals',
  projects: 'Projects',
  opportunities: 'Opportunities',
  about: 'Pricing',
  center: 'Command Center',
  inbound: 'Inbound',
  admin: 'Admin',
  // A thing used, not a screen (kind 'use', DR-0819).
  'camera.focus': 'Looked at one camera',
  'camera.window': 'Watched a camera in its own window',
  'garage.header.press': 'Pressed the garage button',
  'opener.press': 'Pressed a door opener',
  'lesson.open': 'Opened a lesson',
  'reader.read': 'Had a page read aloud',
  'reader.follow': 'Followed along while it read',
  'reader.pitch': 'Changed how the voice sounds',
  'reader.pointer': 'Started reading where they tapped',
  'textsize.change': 'Changed the size of the words',
  // The screens of the apps that count their own (this file's reason to be shared).
  'properties/doors': 'Homes',
  'properties/workorders': 'Work orders',
  'properties/rent': 'Rent',
  'moore/moore': 'Moore Divahs',
};

/** Pure: the words for a recorded name. A name nobody has worded yet loses its code marks and its app. */
export function usedLabel(id) {
  if (VIEW_LABELS[id]) return VIEW_LABELS[id];
  const words = String(id || '')
    .replace(/^[a-z]+\//, '')
    .replace(/[._/-]+/g, ' ')
    .trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Unknown';
}
