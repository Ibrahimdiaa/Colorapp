import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Trash2, Palette } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'تأكيد الحذف',
  cancelText = 'إلغاء',
  type = 'danger',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const typeStyles = {
    danger: {
      iconBg: 'from-red-500 to-red-700',
      iconGlow: 'shadow-red-500/50',
      confirmBg: 'from-red-500 to-red-700 hover:from-red-600 hover:to-red-800',
      confirmShadow: 'shadow-red-500/40',
      ringColor: 'border-red-500/30',
      particleColor: 'bg-red-500',
      textColor: 'text-red-400',
    },
    warning: {
      iconBg: 'from-yellow-500 to-orange-600',
      iconGlow: 'shadow-yellow-500/50',
      confirmBg: 'from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700',
      confirmShadow: 'shadow-yellow-500/40',
      ringColor: 'border-yellow-500/30',
      particleColor: 'bg-yellow-500',
      textColor: 'text-yellow-400',
    },
    info: {
      iconBg: 'from-blue-500 to-blue-700',
      iconGlow: 'shadow-blue-500/50',
      confirmBg: 'from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800',
      confirmShadow: 'shadow-blue-500/40',
      ringColor: 'border-blue-500/30',
      particleColor: 'bg-blue-500',
      textColor: 'text-blue-400',
    },
  };

  const styles = typeStyles[type];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onCancel}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
          />

          {/* Dialog */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50, rotateX: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.5, opacity: 0, y: 50, rotateX: -30 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300, duration: 0.4 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-dark-300 rounded-2xl sm:rounded-3xl border border-gold-500/20 w-full max-w-sm sm:max-w-md shadow-2xl overflow-hidden"
          >
            {/* Top Glow */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-32 sm:w-40 h-32 sm:h-40 rounded-full blur-3xl opacity-20 ${styles.particleColor}`} />

            {/* Floating Particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 100 }}
                  animate={{
                    opacity: [0, 0.6, 0],
                    y: [-20, -150],
                    x: [0, (i % 2 === 0 ? 1 : -1) * (20 + i * 10)],
                  }}
                  transition={{
                    duration: 2 + i * 0.3,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: 'easeOut',
                  }}
                  className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${styles.particleColor}`}
                  style={{ left: `${15 + i * 14}%` }}
                />
              ))}
            </div>

            {/* Close Button */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onCancel}
              className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10 w-8 h-8 rounded-full bg-dark-400 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-200 transition-colors"
            >
              <X size={16} />
            </motion.button>

            {/* Content */}
            <div className="relative z-10 p-6 sm:p-8 pt-8 sm:pt-10 flex flex-col items-center text-center">
              {/* Animated Icon */}
              <div className="relative mb-5 sm:mb-6">
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className={`absolute inset-0 rounded-full border-2 ${styles.ringColor}`}
                />
                <motion.div
                  animate={{ scale: [1, 1.8, 1], opacity: [0.2, 0, 0.2] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                  className={`absolute inset-0 rounded-full border-2 ${styles.ringColor}`}
                />

                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.1 }}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl bg-gradient-to-br ${styles.iconBg} flex items-center justify-center shadow-xl ${styles.iconGlow}`}
                >
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.1, 1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 1 }}
                  >
                    {type === 'danger' ? (
                      <Trash2 className="text-white" size={28} />
                    ) : (
                      <AlertTriangle className="text-white" size={28} />
                    )}
                  </motion.div>
                </motion.div>
              </div>

              {/* Title */}
              <motion.h3
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3"
              >
                {title}
              </motion.h3>

              {/* Message */}
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-sm mb-5 sm:mb-8"
              >
                {message}
              </motion.p>

              {/* Warning Box */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 }}
                className={`w-full p-2.5 sm:p-3 rounded-xl bg-dark-400/80 border ${styles.ringColor} mb-5 sm:mb-6 flex items-center gap-2 sm:gap-3`}
              >
                <AlertTriangle className={`${styles.textColor} shrink-0`} size={16} />
                <p className={`text-xs ${styles.textColor}`}>
                  هذا الإجراء لا يمكن التراجع عنه بعد التنفيذ
                </p>
              </motion.div>

              {/* Buttons */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex gap-2 sm:gap-3 w-full"
              >
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onConfirm}
                  className={`flex-1 py-3 px-4 sm:px-6 bg-gradient-to-l ${styles.confirmBg} text-white rounded-xl font-bold shadow-lg ${styles.confirmShadow} flex items-center justify-center gap-2 transition-all duration-300 text-sm`}
                >
                  <Trash2 size={16} />
                  {confirmText}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onCancel}
                  className="flex-1 py-3 px-4 sm:px-6 bg-dark-400 text-gray-300 rounded-xl font-bold hover:bg-dark-200 hover:text-white transition-all duration-300 border border-gold-500/10 text-sm"
                >
                  {cancelText}
                </motion.button>
              </motion.div>
            </div>

            {/* Bottom line */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className={`h-1 bg-gradient-to-l ${styles.iconBg} origin-right`}
            />

            {/* Brand mark */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 opacity-30">
              <Palette size={10} className="text-gold-400" />
              <span className="text-[9px] text-gray-500">شركة الألوان</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
