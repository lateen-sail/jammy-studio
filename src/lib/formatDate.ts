/** 日付を YYYY-MM-DD にする。利用者の時刻帯の日付にする */
export function formatDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}
