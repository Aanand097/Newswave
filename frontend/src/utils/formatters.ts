import type { LocationItem } from "../types/news";

export function formatPublishDate(dateStr: string | null): string {
  if (!dateStr) return "Unpublished";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(value);
}

export function formatLocationLabel(location: LocationItem | null | undefined): string {
  if (!location) return "Nepal";
  if (location.localArea && location.district) {
    return `${location.localArea}, ${location.district}`;
  }
  if (location.municipality && location.province) {
    return `${location.municipality}, ${location.province}`;
  }
  if (location.district) {
    return `${location.district}, ${location.province}`;
  }
  return location.name;
}
