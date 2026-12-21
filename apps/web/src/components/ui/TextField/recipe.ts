import { sva } from "#styled-system/css";

export const textFieldRecipe = sva({
  slots: ["root", "label", "input"],
  base: {
    root: { display: "flex", flexDirection: "column", gap: "1.5" },
    label: { fontSize: "sm", fontWeight: "medium", color: "fg.muted" },
    input: {
      h: "10",
      px: "3",
      fontSize: "sm",
      bg: "bg.surface",
      borderWidth: "1px",
      borderColor: "border",
      borderRadius: "control",
      outline: "none",
      transition: "common",
      _placeholder: { color: "fg.placeholder" },
      _focusVisible: { borderColor: "accent.focusRing", boxShadow: "focusHalo" },
    },
  },
});
