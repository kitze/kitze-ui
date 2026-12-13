import { ReactFC } from "@/types";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import {
  useLinkableComponent,
  LinkableProps,
} from "../../../hooks/useLinkableComponent";
import { useKitzeUI } from "@/context/KitzeUIContext";
import { VaulMenuItem } from "../VaulMenuItem";
import { useCustomMenu } from "./CustomMenuContext";
import { useBaseMenuItem, BaseMenuItemProps } from "../MenuItem/BaseMenuItem";

export type CustomMenuItemProps = LinkableProps & BaseMenuItemProps;

const DesktopCustomMenuItem: ReactFC<CustomMenuItemProps> = ({
  href,
  external,
  ...props
}) => {
  const {
    Component,
    href: linkHref,
    linkProps,
  } = useLinkableComponent({
    href,
    external,
  });
  const { itemProps, renderContent } = useBaseMenuItem(props);

  const MenuItem = (
    <DropdownMenuPrimitive.Item {...itemProps}>
      {renderContent()}
    </DropdownMenuPrimitive.Item>
  );

  if (Component && !props.disabled) {
    return (
      <Component href={linkHref} {...linkProps}>
        {MenuItem}
      </Component>
    );
  }

  return MenuItem;
};

export const CustomMenuItem: ReactFC<CustomMenuItemProps> = (props) => {
  const { isMobile } = useKitzeUI();
  const { responsive } = useCustomMenu();

  if (isMobile && responsive) {
    return (
      <VaulMenuItem
        href={props.href}
        external={props.external}
        icon={props.icon as any}
        title={props.children}
        onClick={props.onClick}
        disabled={props.disabled}
        variant={props.variant}
        hint={props.hint}
        inlineConfirm={props.inlineConfirm}
        closeOnClick
        classNames={{
          root: props.className ?? props.classNames?.root,
          icon: props.iconClassName ?? props.classNames?.icon,
          title: props.classNames?.content,
        }}
      />
    );
  }

  return <DesktopCustomMenuItem {...props} />;
};
