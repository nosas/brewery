import type { Brew } from './types/database';

/**
 * Calculate average rating from individual taste ratings
 * Returns null if no ratings are present
 */
export function calculateAverageRating(brew: Brew): number | null {
  const ratings = [
    brew.rating_sweetness,
    brew.rating_acidity,
    brew.rating_body,
    brew.rating_aftertaste
  ].filter((r): r is number => r !== null);

  if (ratings.length === 0) return null;

  const sum = ratings.reduce((acc, rating) => acc + rating, 0);
  return Math.round((sum / ratings.length) * 10) / 10; // Round to 1 decimal
}

/**
 * Calculate brew ratio (water:coffee)
 * Returns string like "16.0:1"
 */
export function calculateBrewRatio(
  coffee_grams: number,
  water_grams: number
): string {
  const ratio = water_grams / coffee_grams;
  return `${ratio.toFixed(1)}:1`;
}

/**
 * Format seconds as MM:SS
 */
export function formatTime(seconds: number | null): string {
  if (seconds === null) return '--:--';

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format date as relative time (e.g., "2 days ago", "just now")
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;

  // For older dates, show actual date
  return date.toLocaleDateString();
}

/**
 * Format date as short date string (e.g., "Oct 22, 2024")
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Format date and time (e.g., "Oct 22, 2024 at 9:30 AM")
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Validate rating is between 1-5
 */
export function isValidRating(rating: number | null): boolean {
  if (rating === null) return true; // Null is valid (optional)
  return rating >= 1 && rating <= 5 && Number.isInteger(rating);
}

/**
 * Get rating display (e.g., "4.5 / 5" or "No ratings yet")
 */
export function getRatingDisplay(brew: Brew): string {
  const avg = calculateAverageRating(brew);
  if (avg === null) return 'No ratings yet';
  return `${avg.toFixed(1)} / 5`;
}

/**
 * Get roast level badge color
 */
export function getRoastLevelColor(roastLevel: string | null): string {
  switch (roastLevel) {
    case 'light':
      return 'bg-yellow-100 text-yellow-800';
    case 'medium':
      return 'bg-orange-100 text-orange-800';
    case 'dark':
      return 'bg-gray-700 text-white';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

/**
 * Truncate text to max length with ellipsis
 */
export function truncate(text: string | null, maxLength: number): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
