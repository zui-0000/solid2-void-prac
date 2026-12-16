import { Button as BaseButton } from "@ui-sdk/solid/button";
import { omit, type ComponentProps } from "solid-js";

import { cx } from "#styled-system/css";

import { buttonRecipe, type ButtonVariants } from "./recipe";

type Props = ComponentProps<typeof BaseButton> & ButtonVariants & { class?: string };

export const Button = (props: Props) => {
  const rest = omit(props, "variant", "size", "class");
  return (
    <BaseButton
      {...rest}
      class={cx(buttonRecipe({ variant: props.variant, size: props.size }), props.class)}
    />
  );
};
