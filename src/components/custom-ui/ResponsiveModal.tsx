import React from "react";
import { ReactFC } from "../../types";
import { Modal, ModalProps } from "./Modal";
import { CustomVaul, CustomVaulProps } from "./CustomVaul";
import { useKitzeUI } from "../../context/KitzeUIContext";
import { useControlledOpen } from "../../hooks/useControlledOpen";
import { Button } from "../ui/Button/Button";
import { cn } from "@/cn";

export interface ResponsiveModalProps
  extends Pick<ModalProps, "size" | "classNames"> {
  trigger?: React.ReactNode;
  title?: string;
  children: React.ReactNode;
  showCancel?: boolean;
  onCancel?: () => void;
  onSubmit?: () => void;
  submitText?: string;
  cancelText?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  customVaulProps?: CustomVaulProps;
}

export const ResponsiveModal: ReactFC<ResponsiveModalProps> = ({
  trigger,
  title,
  children,
  showCancel = false,
  onCancel,
  onSubmit,
  submitText = "Submit",
  cancelText = "Cancel",
  open,
  onOpenChange,
  size,
  classNames,
  customVaulProps = {},
}) => {
  const { isMobile } = useKitzeUI();
  const { isOpen, setIsOpen, close } = useControlledOpen({
    open,
    onOpenChange,
  });

  const handleCancel = () => {
    onCancel?.();
    close();
  };

  const handleSubmit = () => {
    onSubmit?.();
  };

  const hasFooter = Boolean(showCancel || onSubmit);
  const footer = hasFooter ? (
    <div
      className={cn(
        "flex items-center justify-end gap-2 pt-2",
        classNames?.footer
      )}
    >
      {showCancel && (
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          className={classNames?.cancelButton}
        >
          {cancelText}
        </Button>
      )}
      {onSubmit && (
        <Button
          type="button"
          color="primary"
          onClick={handleSubmit}
          className={classNames?.submitButton}
        >
          {submitText}
        </Button>
      )}
    </div>
  ) : null;

  if (isMobile) {
    return (
      <CustomVaul
        {...customVaulProps}
        open={isOpen}
        onOpenChange={setIsOpen}
        trigger={trigger}
        title={title}
      >
        <div className="space-y-4">
          <div className="py-4">{children}</div>
          {footer}
        </div>
      </CustomVaul>
    );
  }

  return (
    <Modal
      trigger={trigger}
      title={title}
      open={isOpen}
      onOpenChange={setIsOpen}
      size={size}
      classNames={classNames}
      footer={footer}
    >
      {children}
    </Modal>
  );
};
