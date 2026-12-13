import { useState, useRef, useCallback } from "react";

export interface UseClickWithConfirmOptions {
  onClick?: () => void;
  inlineConfirm?: boolean;
  preventMenuClose?: boolean;
  disabled?: boolean;
}

export const useClickWithConfirm = ({
  onClick,
  inlineConfirm,
  disabled,
}: UseClickWithConfirmOptions) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const isConfirmingRef = useRef(false);

  /**
   * Returns `true` if the action executed (confirmed or no confirmation required),
   * or `false` if blocked (disabled or entering inline confirmation state).
   */
  const handleClick = useCallback(
    (e?: { preventDefault?: () => void; stopPropagation?: () => void }): boolean => {
      if (disabled) {
        e?.preventDefault?.();
        e?.stopPropagation?.();
        return false;
      }

      if (inlineConfirm) {
        if (isConfirmingRef.current) {
          isConfirmingRef.current = false;
          setIsConfirming(false);
          onClick?.();
          return true;
        }
        e?.preventDefault?.();
        e?.stopPropagation?.();
        isConfirmingRef.current = true;
        setIsConfirming(true);
        return false;
      }

      onClick?.();
      return true;
    },
    [disabled, inlineConfirm, onClick]
  );

  const resetConfirm = useCallback(() => {
    if (isConfirmingRef.current) {
      isConfirmingRef.current = false;
      setIsConfirming(false);
    }
  }, []);

  return {
    isConfirming,
    handleClick,
    resetConfirm,
  };
};
