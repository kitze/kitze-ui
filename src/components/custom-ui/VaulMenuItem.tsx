import React from "react";
import { cn } from "@/cn";
import { useVaul } from "./VaulContext";
import { IconType } from "react-icons";
import { ReactFC } from "@/types";
import { useClickWithConfirm } from "@/hooks/useClickWithConfirm";
import { useLinkableComponent } from "@/hooks/useLinkableComponent";

export interface VaulMenuItemClassNames {
  root?: string;
  icon?: string;
  title?: string;
}

export interface VaulMenuItemProps {
  href?: string;
  external?: boolean;
  icon?: IconType | React.ComponentType<{ className?: string }> | React.ReactNode;
  title: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "default" | "danger";
  hint?: string;
  iconColorClass?: string;
  classNames?: VaulMenuItemClassNames;
  closeOnClick?: boolean;
  inlineConfirm?: boolean;
}

export const VaulMenuItem: ReactFC<VaulMenuItemProps> = ({
  href,
  external,
  icon,
  title,
  onClick,
  disabled = false,
  variant = "default",
  iconColorClass,
  classNames = {},
  closeOnClick,
  inlineConfirm,
}) => {
  const vaulContext = useVaul();
  const { Component, href: linkHref, linkProps } = useLinkableComponent({
    href,
    external,
  });

  const { isConfirming, handleClick, resetConfirm } = useClickWithConfirm({
    onClick: () => {
      if (closeOnClick) {
        vaulContext.close();
      }
      onClick?.();
    },
    inlineConfirm,
    disabled,
  });

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === "function") {
      const IconComp = icon as IconType;
      return <IconComp className="size-5" />;
    }
    return icon;
  };

  const innerContent = (
    <>
      {icon && (
        <div
          className={cn(
            "text-xl text-muted-foreground",
            variant === "danger" && "text-red-400",
            iconColorClass,
            classNames.icon
          )}
        >
          {renderIcon()}
        </div>
      )}
      <span
        className={cn(
          "text-lg font-medium text-foreground",
          variant === "danger" && "text-red-400",
          classNames.title
        )}
      >
        {isConfirming ? "Sure?" : title}
      </span>
    </>
  );

  const sharedClassName = cn(
    "h w-full text-left gap-4 p-4",
    "text-foreground",
    !disabled && "active:bg-muted cursor-pointer",
    disabled && "opacity-40 cursor-not-allowed pointer-events-none",
    "touch-manipulation",
    classNames.root
  );

  if (href && Component) {
    if (disabled) {
      return (
        <span
          role="menuitem"
          aria-disabled="true"
          className={sharedClassName}
        >
          {innerContent}
        </span>
      );
    }

    return (
      <Component
        href={linkHref}
        {...linkProps}
        className={sharedClassName}
        onClick={(e: React.MouseEvent) => {
          handleClick(e);
        }}
        onPointerLeave={resetConfirm}
      >
        {innerContent}
      </Component>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      className={sharedClassName}
      onClick={(e) => {
        handleClick(e);
      }}
      onPointerLeave={resetConfirm}
    >
      {innerContent}
    </button>
  );
};
