import { Field, FieldLabel } from "@ui-sdk/solid/field";
import { Input } from "@ui-sdk/solid/input";

import { textFieldRecipe } from "./recipe";

type Props = {
  label: string;
  name: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
};

// ラベル付きの 1 行の入力欄
export const TextField = (props: Props) => {
  const classes = textFieldRecipe();
  return (
    <Field class={classes.root}>
      <FieldLabel class={classes.label}>{props.label}</FieldLabel>
      <Input
        class={classes.input}
        name={props.name}
        type="search"
        placeholder={props.placeholder}
        value={props.value}
        // value を渡すと controlled になり、ここで value を更新しないと入力が元に戻される
        onValueChange={(value) => props.onValueChange(value)}
      />
    </Field>
  );
};
