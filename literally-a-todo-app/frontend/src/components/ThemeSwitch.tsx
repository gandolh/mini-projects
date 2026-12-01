import { setTheme, useTheme } from "../lib/theme";
import { RadioGroup } from "./ui/RadioGroup";

const THEMES = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export function ThemeSwitch() {
  return (
    <RadioGroup
      label="Theme"
      look="segmented"
      chosen="frame"
      options={THEMES}
      value={useTheme()}
      onValueChange={setTheme}
    />
  );
}
