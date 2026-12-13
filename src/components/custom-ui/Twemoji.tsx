import { ReactFC, Size } from "@/types";
import { cn } from "@/cn";
import { ErrorBoundary } from "react-error-boundary";
import twemoji from "@twemoji/api";
import { useEffect, useState, Fragment, ReactNode } from "react";

const sizeClasses = {
  xs: "w-4 h-4",
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-12 h-12",
  xl: "w-16 h-16",
} as const;

const fontSizeClasses = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
} as const;

export type TwemojiProps = {
  emoji?: string;
  size?: Size;
  className?: string;
  children?: React.ReactNode;
};

const parseEmojiTextToNodes = (text: string): ReactNode[] => {
  if (typeof document === "undefined") {
    return [text];
  }
  const container = document.createElement("div");
  container.textContent = text;
  twemoji.parse(container);

  const nodes: ReactNode[] = [];
  container.childNodes.forEach((node, index) => {
    if (node.nodeType === Node.TEXT_NODE) {
      nodes.push(node.textContent);
    } else if (
      node.nodeType === Node.ELEMENT_NODE &&
      node instanceof HTMLImageElement
    ) {
      nodes.push(
        <img
          key={`twemoji-${index}`}
          src={node.src}
          alt={node.alt}
          draggable={false}
          className="inline-block h-full w-full object-contain"
        />
      );
    }
  });
  return nodes;
};

const TwemojiInner = ({
  content,
  size,
  className,
  isMounted,
}: {
  content: ReactNode;
  size: Size;
  className?: string;
  isMounted: boolean;
}) => {
  const rendered =
    isMounted && typeof content === "string"
      ? parseEmojiTextToNodes(content)
      : content;

  return (
    <span
      className={cn(
        sizeClasses[size],
        "inline-flex items-center justify-center align-middle",
        className
      )}
    >
      {rendered}
    </span>
  );
};

export const Twemoji: ReactFC<TwemojiProps> = ({
  emoji,
  size = "md",
  className,
  children,
}) => {
  const content = emoji ?? children;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <ErrorBoundary
      fallback={
        <span
          className={cn(
            "inline-flex items-center justify-center align-middle",
            fontSizeClasses[size],
            className
          )}
        >
          {content}
        </span>
      }
      onError={(error: Error, info: React.ErrorInfo) => {
        console.warn("Twemoji failed to render:", error, info);
      }}
    >
      <TwemojiInner
        content={content}
        size={size}
        className={className}
        isMounted={isMounted}
      />
    </ErrorBoundary>
  );
};

// Matches real emoji sequences (keycaps, regional indicator flags, and Extended_Pictographic
// with optional skin-tone modifiers, variation selectors, and ZWJ chains) without matching
// plain ASCII digits, '#', or '*'.
const emojiSequenceRegex =
  /(?:[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;

type TwemojiAreaProps = {
  children: string;
  size?: Size;
  className?: string;
};

export const TwemojiArea: ReactFC<TwemojiAreaProps> = ({
  children,
  size = "sm",
  className,
}) => {
  if (typeof children !== "string") {
    console.warn("TwemojiArea only accepts string children");
    return <>{children}</>;
  }

  emojiSequenceRegex.lastIndex = 0;
  if (!emojiSequenceRegex.test(children)) {
    return <>{children}</>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  emojiSequenceRegex.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = emojiSequenceRegex.exec(children)) !== null) {
    const emoji = match[0];
    const startIndex = match.index;

    if (startIndex > lastIndex) {
      parts.push(children.slice(lastIndex, startIndex));
    }

    parts.push(
      <Twemoji key={`${emoji}-${startIndex}`} size={size}>
        {emoji}
      </Twemoji>
    );

    lastIndex = startIndex + emoji.length;
  }

  if (lastIndex < children.length) {
    parts.push(children.slice(lastIndex));
  }

  return (
    <span className={className}>
      {parts.map((part, i) => (
        <Fragment key={i}>{part}</Fragment>
      ))}
    </span>
  );
};
