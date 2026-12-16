import { sva } from "#styled-system/css";

// UI SDK の Dialog の部品ごとのスタイル。開閉のアニメーションは data-starting-style・data-ending-style で書く
export const dialogRecipe = sva({
  slots: ["backdrop", "content", "header", "title", "description", "body", "footer", "close"],
  base: {
    backdrop: {
      position: "fixed",
      inset: "0",
      bg: "bg.backdrop",
      transition: "opacity",
      "&[data-starting-style], &[data-ending-style]": { opacity: "0" },
    },
    content: {
      // 画面の端から 1rem 離した枠の中で、上下左右の真ん中に置く。幅は最大 32rem（lg）
      position: "fixed",
      inset: "4",
      m: "auto",
      w: "full",
      maxW: "lg",
      h: "fit-content",
      maxH: "full",
      overflowY: "auto",
      display: "flex",
      flexDirection: "column",
      gap: "5",
      p: "6",
      bg: "bg.surface",
      borderRadius: "dialog",
      boxShadow: "dialog",
      transition: "common",
      "&[data-starting-style], &[data-ending-style]": { opacity: "0", transform: "scale(0.96)" },
    },
    header: { display: "flex", flexDirection: "column", gap: "1", pr: "8" },
    title: { fontSize: "lg", fontWeight: "semibold", color: "fg" },
    description: { fontSize: "sm", color: "fg.muted" },
    body: { display: "flex", flexDirection: "column", gap: "3" },
    footer: { display: "flex", justifyContent: "flex-end", gap: "2" },
    close: {
      position: "absolute",
      top: "4",
      right: "4",
      display: "grid",
      placeItems: "center",
      w: "8",
      h: "8",
      color: "fg.subtle",
      borderRadius: "control",
      cursor: "pointer",
      _hover: { bg: "bg.muted", color: "fg" },
      "& svg": { w: "4", h: "4" },
    },
  },
});
