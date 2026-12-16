const formatter = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long" });

// YYYY-MM-DD を「2026年12月17日」の形にする。時差でずれないよう、UTC の日付として読む
export const formatDate = (isoDate: string) => formatter.format(new Date(`${isoDate}T00:00:00Z`));
