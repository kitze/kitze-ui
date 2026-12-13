import { useOptionalKitzeUI } from "../context/KitzeUIContext";

export interface LinkableProps {
  href?: string;
  external?: boolean;
  target?: string;
  rel?: string;
}

export function useLinkableComponent<T extends LinkableProps>(props: T) {
  const { href, external, ...rest } = props;
  const kitzeUI = useOptionalKitzeUI();

  const linkProps = {
    ...rest,
    ...(external && {
      target: "_blank",
      rel: "noopener noreferrer",
    }),
  };

  const InternalLink = kitzeUI?.LinkComponent ?? "a";
  const Component = href ? (external ? "a" : InternalLink) : undefined;

  return {
    Component,
    href,
    linkProps,
  };
}
