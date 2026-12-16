import { sva } from "#styled-system/css";

export const textFieldRecipe = sva({
  slots: ["root", "label", "input"],
  base: {
    root: { display: "flex", flexDirection: "column", gap: "1.5" },
    label: { fontSize: "sm", fontWeight: "medium", color: "gray.700" },
    input: {
      h: "10",
      px: "3",
      fontSize: "sm",
      bg: "white",
      borderWidth: "1px",
      borderColor: "gray.300",
      borderRadius: "md",
      outline: "none",
      transition: "border-color 0.15s, box-shadow 0.15s",
      _placeholder: { color: "gray.400" },
      _focusVisible: { borderColor: "blue.500", boxShadow: "0 0 0 3px {colors.blue.100}" },
    },
  },
});
