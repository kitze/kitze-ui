import React from "react";
import { ReactFC } from "../../types";
import { cn } from "@/cn";
import { useOptionalKitzeUI } from "@/context/KitzeUIContext";

export interface ConditionalNextLinkClassNames {
  link?: string;
}

export interface ConditionalNextLinkProps {
  href?: string;
  className?: string;
  classNames?: ConditionalNextLinkClassNames;
  prefetch?: boolean;
}

export const ConditionalNextLink: ReactFC<ConditionalNextLinkProps> = ({
  href,
  children,
  className,
  classNames = {},
  prefetch,
}) => {
  const kitzeUI = useOptionalKitzeUI();

  if (!href) {
    return <>{children}</>;
  }

  const LinkComponent = kitzeUI?.LinkComponent;
  if (LinkComponent) {
    return (
      <LinkComponent
        href={href}
        className={cn(className, classNames.link)}
        prefetch={prefetch}
      >
        {children}
      </LinkComponent>
    );
  }

  return (
    <a href={href} className={cn(className, classNames.link)}>
      {children}
    </a>
  );
};
