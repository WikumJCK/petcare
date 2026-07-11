// Haversine distance calculation between two lat/lng points in km
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Get marker color class based on animal status
export function getStatusColor(status) {
  const colors = {
    reported: '#EAB308',        // yellow
    volunteer_enroute: '#F97316', // orange
    rescued: '#9CA3AF',         // gray
    fostered: '#3B82F6',        // blue
    available_adoption: '#22C55E', // green
    adopted: '#9CA3AF',         // gray
    lost: '#EF4444',            // red
    found: '#8B5CF6',           // purple
  };
  return colors[status] || '#EAB308';
}

export function getStatusLabel(status) {
  const labels = {
    reported: 'Reported',
    volunteer_enroute: 'Volunteer En Route',
    rescued: 'Rescued',
    fostered: 'In Foster Care',
    available_adoption: 'Available for Adoption',
    adopted: 'Adopted',
    lost: 'Lost Pet',
    found: 'Found Pet',
  };
  return labels[status] || status;
}

export function getStatusEmoji(status) {
  const emojis = {
    reported: '🟡',
    volunteer_enroute: '🟠',
    rescued: '⚪',
    fostered: '🔵',
    available_adoption: '🟢',
    adopted: '✅',
    lost: '🔴',
    found: '🟣',
  };
  return emojis[status] || '🟡';
}

export function getAnimalEmoji(type) {
  const emojis = {
    dog: '🐕',
    cat: '🐈',
    bird: '🐦',
    rabbit: '🐇',
    cow: '🐄',
    other: '🐾',
  };
  return emojis[type] || '🐾';
}

export function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString();
}

export function formatConditions(animal) {
  const conditions = [];
  if (animal.condition_injured) conditions.push('Injured');
  if (animal.condition_sick) conditions.push('Sick');
  if (animal.condition_hungry) conditions.push('Hungry');
  if (animal.condition_pregnant) conditions.push('Pregnant');
  if (animal.condition_with_babies) conditions.push('With babies');
  if (animal.condition_aggressive) conditions.push('Aggressive');
  if (animal.condition_friendly) conditions.push('Friendly');
  if (animal.condition_urgent) conditions.push('Needs urgent help');
  return conditions;
}
