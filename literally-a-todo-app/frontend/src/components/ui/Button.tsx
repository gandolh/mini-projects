import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import { cn } from "../../lib/cn";

const VARIANTS = {
  icon: "grid size-10 shrink-0 cursor-pointer place-items-center text-primary not-data-disabled:hover:bg-line not-data-disabled:active:bg-primary not-data-disabled:active:text-on-primary data-disabled:cursor-default data-disabled:text-muted dense:size-9 touch:h-12 touch:w-11",
  default: "cursor-pointer px-2",
} as const;

type Props = Omit<ComponentProps<typeof BaseButton>, "className"> & {
  variant?: keyof typeof VARIANTS;
  className?: string;
};

export function Button({ variant = "default", className, ...rest }: Props) {
  return <BaseButton {...rest} className={cn(VARIANTS[variant], className)} />;
}
