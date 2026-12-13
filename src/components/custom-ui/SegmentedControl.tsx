import { ReactNode } from "react";
import { cn } from "@/cn";
import { CustomTabs, CustomTabsProps } from "./CustomTabs";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode | React.ComponentType<{ className?: string }>;
}

// Keep the Option alias for backwards compatibility
export type Option<T extends string = string> = SegmentedControlOption<T>;

export interface SegmentedControlProps<T extends string = string>
  extends Omit<CustomTabsProps<T>, "tabs"> {
  options: SegmentedControlOption<T>[];
}

export const SegmentedControl = <T extends string = string>({
  options,
  ...props
}: SegmentedControlProps<T>) => {
  const normalizedTabs = options.map((option) => ({
    ...option,
    icon:
      typeof option.icon === "function" ? (
        <option.icon className="size-4" />
      ) : (
        option.icon
      ),
  }));
  return (
    <CustomTabs
      {...props}
      tabs={normalizedTabs}
      className={cn(props.className)}
    />
  );
};
