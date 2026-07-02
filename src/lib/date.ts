const KST_TIME_ZONE = "Asia/Seoul";

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: KST_TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: KST_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDateKey(date: Date): string {
  return dateKeyFormatter.format(date);
}

export function getTodayDateKey(): string {
  return formatDateKey(new Date());
}

export function formatTimeKST(timestamp: number): string {
  return timeFormatter.format(timestamp);
}

export function nowTimeString(): string {
  return formatTimeKST(Date.now());
}
