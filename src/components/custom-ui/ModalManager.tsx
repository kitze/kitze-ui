"use client";

import { ModalProps } from "./Modal";
import { ResponsiveModal } from "./ResponsiveModal";
import { CustomAlert } from "./CustomAlert";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  memo,
} from "react";

export type OpenModalProps = {
  title?: string;
  component:
    | ((props: { close: () => void }) => React.ReactNode)
    | React.ComponentType<any>;
  props?: Record<string, any>;
  size?: ModalProps["size"];
  classNames?: ModalProps["classNames"];
};

type ModalConfig = OpenModalProps & {
  id: string;
};

type AlertConfig = {
  id: string;
  message?: string;
  onOkay?: () => void;
  onCancel?: () => void;
  title?: string;
  actionText?: string;
  cancelText?: string;
  isOpen: boolean;
};

type ModalContextType = {
  openModal: (config: OpenModalProps) => string;
  closeModal: (id: string) => void;
  closeAllModals: () => void;
  showConfirm: (config: {
    message?: string;
    onOkay?: () => void;
    onCancel?: () => void;
    title?: string;
    actionText?: string;
    cancelText?: string;
  }) => string;
  showConfirmDelete: (config: {
    message?: string;
    onDelete?: () => void;
    onCancel?: () => void;
  }) => string;
};

const ModalContext = createContext<ModalContextType | null>(null);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};

export type ModalManagerProps = {
  classNames?: {
    root?: string;
  };
  children?: React.ReactNode;
};

const ModalList = memo(function ModalList({
  modals,
  onClose,
}: {
  modals: ModalConfig[];
  onClose: (id: string) => void;
}) {
  return (
    <>
      {modals.map(
        ({ id, title, component: Component, props, size, classNames }) => (
          <div key={id} className="pointer-events-auto">
            <ResponsiveModal
              title={title}
              showCancel={true}
              onCancel={() => onClose(id)}
              open={true}
              onOpenChange={(open) => {
                if (!open) onClose(id);
              }}
              size={size}
              classNames={classNames}
            >
              {typeof Component === "function" ? (
                <Component {...props} close={() => onClose(id)} />
              ) : (
                // @ts-ignore
                <Component {...props} />
              )}
            </ResponsiveModal>
          </div>
        )
      )}
    </>
  );
});

const AlertList = memo(function AlertList({
  alerts,
  onSettle,
}: {
  alerts: AlertConfig[];
  onSettle: (alert: AlertConfig, outcome: "confirm" | "cancel") => void;
}) {
  return (
    <>
      {alerts.map((alert) => (
        <CustomAlert
          key={alert.id}
          open={alert.isOpen}
          onOpenChange={(open) => {
            if (!open) {
              onSettle(alert, "cancel");
            }
          }}
          title={alert.title}
          description={alert.message}
          actionText={alert.actionText}
          cancelText={alert.cancelText}
          onAction={() => onSettle(alert, "confirm")}
          onCancel={() => onSettle(alert, "cancel")}
        />
      ))}
    </>
  );
});

let idCounter = 0;
const nextId = () => `km_${Date.now().toString(36)}_${++idCounter}`;

export const ModalManager = memo(function ModalManager({
  children,
}: ModalManagerProps) {
  const [modals, setModals] = useState<ModalConfig[]>([]);
  const [alerts, setAlerts] = useState<AlertConfig[]>([]);
  const settledAlertsRef = useRef<Set<string>>(new Set());
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current.values()) {
        clearTimeout(timer);
      }
      timersRef.current.clear();
    };
  }, []);

  const openModal = useCallback((config: OpenModalProps) => {
    const id = nextId();
    setModals((prev) => [...prev, { ...config, id }]);
    return id;
  }, []);

  const closeModal = useCallback((id: string) => {
    setModals((prev) => prev.filter((modal) => modal.id !== id));
  }, []);

  const closeAllModals = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    settledAlertsRef.current.clear();
    setModals([]);
    setAlerts([]);
  }, []);

  const settleAlert = useCallback(
    (alert: AlertConfig, outcome: "confirm" | "cancel") => {
      if (settledAlertsRef.current.has(alert.id)) {
        return;
      }
      settledAlertsRef.current.add(alert.id);

      setAlerts((prev) =>
        prev.map((item) =>
          item.id === alert.id ? { ...item, isOpen: false } : item
        )
      );

      const timer = setTimeout(() => {
        timersRef.current.delete(alert.id);
        settledAlertsRef.current.delete(alert.id);
        setAlerts((prev) => prev.filter((item) => item.id !== alert.id));
      }, 200);
      timersRef.current.set(alert.id, timer);

      if (outcome === "confirm") {
        alert.onOkay?.();
      } else {
        alert.onCancel?.();
      }
    },
    []
  );

  const showConfirm = useCallback(
    (config: {
      message?: string;
      onOkay?: () => void;
      onCancel?: () => void;
      title?: string;
      actionText?: string;
      cancelText?: string;
    }) => {
      const id = nextId();
      setAlerts((prev) => [
        ...prev,
        {
          id,
          message: config.message || "Are you sure?",
          onOkay: config.onOkay,
          onCancel: config.onCancel,
          title: config.title,
          actionText: config.actionText,
          cancelText: config.cancelText,
          isOpen: true,
        },
      ]);
      return id;
    },
    []
  );

  const showConfirmDelete = useCallback(
    (config: {
      message?: string;
      onDelete?: () => void;
      onCancel?: () => void;
    }) => {
      return showConfirm({
        title: "Confirm Delete",
        message: config.message || "Are you sure you want to delete this item?",
        onOkay: config.onDelete,
        onCancel: config.onCancel,
        actionText: "Delete",
        cancelText: "Cancel",
      });
    },
    [showConfirm]
  );

  const contextValue = useMemo(
    () => ({
      openModal,
      closeModal,
      closeAllModals,
      showConfirm,
      showConfirmDelete,
    }),
    [openModal, closeModal, closeAllModals, showConfirm, showConfirmDelete]
  );

  return (
    <ModalContext.Provider value={contextValue}>
      {children}
      <ModalList modals={modals} onClose={closeModal} />
      <AlertList alerts={alerts} onSettle={settleAlert} />
    </ModalContext.Provider>
  );
});
