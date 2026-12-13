import { SegmentedControlOption } from "./SegmentedControl";
import { VaulMenuItem } from "./VaulMenuItem";
import { cn } from "@/cn";

export interface ResponsiveSegmentedControlMobileMenuItemProps<T extends string> {
  option: SegmentedControlOption<T>;
  isSelected: boolean;
  onChange?: (value: T) => void;
  disabled?: boolean;
  closeOnClick?: boolean;
}

export const ResponsiveSegmentedControlMobileMenuItem = <T extends string>({
  option,
  isSelected,
  onChange,
  disabled = false,
  closeOnClick = true,
}: ResponsiveSegmentedControlMobileMenuItemProps<T>) => {
  return (
    <VaulMenuItem
      key={option.value}
      title={option.label}
      closeOnClick={closeOnClick}
      disabled={disabled}
      icon={option.icon}
      onClick={() => {
        if (!disabled) {
          onChange?.(option.value);
        }
      }}
      classNames={{
        root: cn(
          "py-3",
          isSelected && "bg-foreground/5 dark:bg-foreground/10"
        ),
      }}
    />
  );
};
