import { cn } from "../lib/cn";

interface Props {
  name: string;
  className?: string;
}

export function Icon({ name, className }: Props) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-[1em] overflow-hidden font-icon [font-feature-settings:'liga'] text-icon leading-none font-normal tracking-normal whitespace-nowrap normal-case not-italic antialiased [direction:ltr]",
        className,
      )}
    >
      {name}
    </span>
  );
}
