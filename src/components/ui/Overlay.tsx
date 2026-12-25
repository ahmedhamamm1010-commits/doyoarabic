import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-lg',
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
            className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-white p-5 sm:p-6 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white`}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {title && (
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-xl font-extrabold text-[#3C3C3C] dark:text-white">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:bg-[#223841] dark:hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const Sheet: React.FC<SheetProps> = ({ open, onClose, title, children }) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-t-3xl border-t-2 border-[#E5E5E5] bg-white p-5 pb-8 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-[#E5E5E5] dark:bg-[#37464F]" />
            {title && (
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-[#3C3C3C] dark:text-white">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="إغلاق"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#777777] hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:bg-[#223841] dark:hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
