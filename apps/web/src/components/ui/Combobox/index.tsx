import {
  Combobox as BaseCombobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@ui-sdk/solid/combobox";
import { For } from "solid-js";

import { comboboxRecipe } from "./recipe";

export type ComboboxOption = { value: string; label: string };

type Props = {
  label: string;
  placeholder?: string;
  options: readonly ComboboxOption[];
  value: string | null;
  onValueChange: (value: string | null) => void;
  emptyText?: string;
};

// 一覧から 1 つ選ぶ入力欄。文字を打つと候補が絞られる
export const Combobox = (props: Props) => {
  const classes = comboboxRecipe();
  const labelOf = (value: string) =>
    props.options.find((option) => option.value === value)?.label ?? value;

  return (
    <BaseCombobox
      value={props.value}
      onValueChange={(next) => props.onValueChange(next)}
      itemToLabel={labelOf}
      autoHighlight
    >
      <div class={classes.root}>
        <ComboboxLabel class={classes.label}>{props.label}</ComboboxLabel>
        <div class={classes.control}>
          <ComboboxInput class={classes.input} placeholder={props.placeholder} />
          <ComboboxClear class={classes.clear} aria-label={`${props.label}をクリア`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </ComboboxClear>
          <ComboboxTrigger class={classes.trigger} aria-label={`${props.label}の候補を開く`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </ComboboxTrigger>
        </div>
      </div>
      <ComboboxContent class={classes.content}>
        <ComboboxEmpty class={classes.empty}>{props.emptyText ?? "見つかりません"}</ComboboxEmpty>
        <ComboboxList>
          <For each={props.options}>
            {(option) => (
              <ComboboxItem class={classes.item} value={option.value} label={option.label}>
                {option.label}
                <ComboboxItemIndicator class={classes.indicator}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </ComboboxItemIndicator>
              </ComboboxItem>
            )}
          </For>
        </ComboboxList>
      </ComboboxContent>
    </BaseCombobox>
  );
};
