import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Icon } from "../Icon";

interface Props {
  checked: boolean;
  onChange: () => void;
  label: string;
}

export function Checkbox({ checked, onChange, label }: Props) {
  return (
    <BaseCheckbox.Root
      checked={checked}
      onCheckedChange={onChange}
      aria-label={label}
      className="relative m-[11px] grid size-[18px] shrink-0 cursor-pointer place-items-center border border-outline bg-surface-lowest before:absolute before:-inset-[11px] data-checked:border-primary data-checked:bg-primary touch:mx-[13px] touch:my-[15px] touch:before:-inset-x-[13px] touch:before:-inset-y-[15px] dense:m-[9px] dense:before:-inset-[9px]"
    >
      <BaseCheckbox.Indicator className="grid place-items-center">
        <Icon name="check" className="text-tick text-on-primary [font-variation-settings:'FILL'_1]" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
