import {
  useEffect,
  useRef,
  Children,
  cloneElement,
  createElement,
  isValidElement,
  ReactElement,
  ReactNode,
  Ref,
  RefObject,
} from "react";
import twemoji from "@twemoji/api";

export interface TwemojiReactProps {
  children?: ReactNode;
  noWrapper?: boolean;
  options?: object;
  tag?: string;
}

const shallowEqualObjects = (
  a: object | null | undefined,
  b: object | null | undefined
): boolean => {
  if (Object.is(a, b)) return true;
  if (!a || !b) return false;
  const entriesA = Object.entries(a);
  const entriesB = Object.entries(b);
  if (entriesA.length !== entriesB.length) return false;
  const mapB = new Map(entriesB);
  return entriesA.every(([key, value]) => mapB.has(key) && Object.is(value, mapB.get(key)));
};

export const TwemojiReact = ({
  children,
  noWrapper = false,
  options = {},
  tag = "div",
  ...other
}: TwemojiReactProps) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const childNodesRef = useRef<Map<number, HTMLElement>>(new Map());
  const prevRef = useRef<{
    children: ReactNode;
    noWrapper: boolean;
    options: object;
    tag: string;
  } | null>(null);

  useEffect(() => {
    const prev = prevRef.current;
    const same =
      prev !== null &&
      Object.is(prev.children, children) &&
      prev.noWrapper === noWrapper &&
      prev.tag === tag &&
      shallowEqualObjects(prev.options, options);

    if (same) {
      return;
    }

    if (noWrapper) {
      for (const node of childNodesRef.current.values()) {
        try {
          twemoji.parse(node, options);
        } catch (err) {
          console.warn("Failed to parse individual twemoji:", err);
        }
      }
    } else if (rootRef.current) {
      twemoji.parse(rootRef.current, options);
    }

    prevRef.current = { children, noWrapper, options, tag };
  }, [children, noWrapper, options, tag]);

  if (noWrapper) {
    return (
      <>
        {Children.map(children, (child, index) => {
          if (!isValidElement<{ ref?: Ref<HTMLElement> }>(child)) {
            return child;
          }
          const element = child as ReactElement<{ ref?: Ref<HTMLElement> }>;
          const originalRef = element.props.ref;
          return cloneElement(element, {
            ref: (node: HTMLElement | null) => {
              if (node) {
                childNodesRef.current.set(index, node);
              } else {
                childNodesRef.current.delete(index);
              }
              if (typeof originalRef === "function") {
                originalRef(node);
              } else if (originalRef && typeof originalRef === "object") {
                (originalRef as RefObject<HTMLElement | null>).current = node;
              }
            },
          });
        })}
      </>
    );
  }

  const elementProps = { ...other, ref: rootRef };
  return createElement(tag, elementProps, children);
};
