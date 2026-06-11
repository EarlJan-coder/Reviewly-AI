export function formatDate(value?: string | Date | null) {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function formatDateTime(value?: string | Date | null) {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function formatBytes(bytes: number) {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / 1024 ** index;

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

export function truncateText(text: string | null | undefined, length = 130) {
  if (!text) {
    return "No preview available yet.";
  }

  return text.length > length ? `${text.slice(0, length).trim()}...` : text;
}

export function usageCount(
  usage: Record<string, { count: number; tokensUsed: number }> | undefined,
  action: string
) {
  return usage?.[action]?.count ?? 0;
}
