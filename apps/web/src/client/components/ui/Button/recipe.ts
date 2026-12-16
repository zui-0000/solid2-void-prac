import { cva, type RecipeVariantProps } from "#styled-system/css";

export const buttonRecipe = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "1.5",
    borderRadius: "md",
    fontWeight: "medium",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "background-color 0.15s, border-color 0.15s",
    _focusVisible: { outline: "2px solid", outlineColor: "blue.500", outlineOffset: "2px" },
    "&[data-disabled]": { opacity: 0.5, cursor: "not-allowed" },
  },
  variants: {
    variant: {
      solid: {
        bg: "blue.600",
        color: "white",
        "&:not([data-disabled]):hover": { bg: "blue.700" },
      },
      outline: {
        bg: "white",
        color: "gray.800",
        borderWidth: "1px",
        borderColor: "gray.300",
        "&:not([data-disabled]):hover": { bg: "gray.50" },
      },
      ghost: {
        bg: "transparent",
        color: "gray.700",
        "&:not([data-disabled]):hover": { bg: "gray.100" },
      },
    },
    size: {
      sm: { h: "8", px: "3", fontSize: "sm" },
      md: { h: "10", px: "4", fontSize: "sm" },
      icon: { h: "8", w: "8", p: "0" },
    },
  },
  defaultVariants: { variant: "solid", size: "md" },
});

export type ButtonVariants = NonNullable<RecipeVariantProps<typeof buttonRecipe>>;
