"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { Button } from "../ui/Button";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
  isLoading?: boolean;
};

export function LeaveSessionModal({ open, onOpenChange, onConfirm, isLoading }: Props) {
  const confirm = async () => {
    await onConfirm();
    onOpenChange(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 -translate-y-1/2 border-0 bg-transparent p-0 shadow-none outline-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl glass px-6 py-7 sm:px-8 sm:py-8 shadow-[0_0_60px_rgba(0,0,0,0.35)] ring-1 ring-white/10"
          >
            <Dialog.Title className="text-xl font-extrabold tracking-tight">Leave session</Dialog.Title>
            <Dialog.Description className="mt-3 text-sm leading-relaxed text-slate-400">
              You will return to your dashboard. The room stays open for your mentor until they end it.
            </Dialog.Description>

            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <Dialog.Close asChild>
                <Button variant="ghost" disabled={isLoading} onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
              </Dialog.Close>
              <Button variant="primary" isLoading={isLoading} disabled={isLoading} onClick={confirm}>
                Leave session
              </Button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
