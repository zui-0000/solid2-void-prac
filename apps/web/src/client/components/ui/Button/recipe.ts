import { cva, type RecipeVariantProps } from "#styled-system/css";

export const buttonRecipe = cva({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "1.5",
    borderRadius: "control",
    fontWeight: "medium",
    whiteSpace: "nowrap",
    cursor: "pointer",
    transition: "colors",
    focusVisibleRing: "outside",
    focusRingColor: "accent.focusRing",
    "&[data-disabled]": { opacity: "0.5", cursor: "not-allowed" },
  },
  variants: {
    variant: {
      solid: {
        bg: "accent",
        color: "fg.onAccent",
        "&:not([data-disabled]):hover": { bg: "accent.hover" },
      },
      outline: {
        bg: "bg.surface",
        color: "fg",
        borderWidth: "1px",
        borderColor: "border",
        "&:not([data-disabled]):hover": { bg: "bg.subtle" },
      },
      ghost: {
        bg: "transparent",
        color: "fg",
        "&:not([data-disabled]):hover": { bg: "bg.muted" },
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
