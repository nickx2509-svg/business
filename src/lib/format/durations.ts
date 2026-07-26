// lib/formatters/duration.ts

/**
 * Converts minutes into a readable duration.
 *
 * Examples:
 * 0      -> "-"
 * 30     -> "30m"
 * 60     -> "1h"
 * 90     -> "1h 30m"
 * 125    -> "2h 5m"
 */
export function formatMinutes(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return "-";

  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hrs === 0) {
    return `${mins}m`;
  }

  if (mins === 0) {
    return `${hrs}h`;
  }

  return `${hrs}h ${mins}m`;
}

/**
 * Converts total seconds into HH:MM:SS.
 *
 * Examples:
 * 0      -> "00:00:00"
 * 65     -> "00:01:05"
 * 3310   -> "00:55:10"
 * 3661   -> "01:01:01"
 */
export function formatSeconds(seconds?: number | null): string {
  const total = Math.max(0, seconds ?? 0);

  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  return [
    hrs.toString().padStart(2, "0"),
    mins.toString().padStart(2, "0"),
    secs.toString().padStart(2, "0"),
  ].join(":");
}

/**
 * Returns a human-readable "time ago" label.
 *
 * Examples:
 * Just now
 * 5 min ago
 * 1 hour ago
 * 3 hours ago
 * Yesterday
 * 4 days ago
 */
export function formatLastActivity(date?: Date | string | null): string {
  if (!date) return "-";

  const activity = new Date(date).getTime();
  const now = Date.now();

  const diff = Math.max(0, now - activity);

  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min${minutes > 1 ? "s" : ""} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days === 1) {
    return "Yesterday";
  }

  if (days < 30) {
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }

  const months = Math.floor(days / 30);

  if (months < 12) {
    return `${months} month${months > 1 ? "s" : ""} ago`;
  }

  const years = Math.floor(months / 12);

  return `${years} year${years > 1 ? "s" : ""} ago`;
}
