import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/**
 * AppModal — Modal notifikasi universal (menggantikan alert() di seluruh app)
 *
 * Props:
 *  isOpen   : boolean
 *  type     : 'success' | 'error' | 'warning' | 'info' | 'confirm'
 *  title    : string  — judul pesan
 *  message  : string  — isi pesan
 *  onClose  : fn      — callback tutup / tombol OK / tombol Batal
 *  onConfirm: fn?     — callback konfirmasi (hanya untuk type='confirm')
 *  confirmText : string? — teks tombol konfirmasi (default 'Ya, Lanjutkan')
 *  cancelText  : string? — teks tombol batal (default 'Batal')
 */

const CONFIG = {
  success: {
    icon: CheckCircle,
    ring: 'bg-green-100',
    iconColor: 'text-green-500',
    btnColor: 'bg-green-500 hover:bg-green-600 shadow-green-200',
    titleColor: 'text-green-700',
  },
  error: {
    icon: XCircle,
    ring: 'bg-red-100',
    iconColor: 'text-red-500',
    btnColor: 'bg-red-500 hover:bg-red-600 shadow-red-200',
    titleColor: 'text-red-700',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'bg-amber-100',
    iconColor: 'text-amber-500',
    btnColor: 'bg-amber-500 hover:bg-amber-600 shadow-amber-200',
    titleColor: 'text-amber-700',
  },
  info: {
    icon: Info,
    ring: 'bg-blue-100',
    iconColor: 'text-blue-500',
    btnColor: 'bg-blue-500 hover:bg-blue-600 shadow-blue-200',
    titleColor: 'text-blue-700',
  },
  confirm: {
    icon: AlertTriangle,
    ring: 'bg-[#FFA552]',
    iconColor: 'text-[#FFA552]',
    btnColor: 'bg-[#FFA552] hover:bg-[#e09040] shadow-[#FFA552]/20',
    titleColor: 'text-[#70451B]',
  },
};

const AppModal = ({
  isOpen,
  type = 'info',
  title,
  message,
  onClose,
  onConfirm,
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  okText = 'Oke, Mengerti',
}) => {
  // Tutup dengan Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cfg = CONFIG[type] || CONFIG.info;
  const Icon = cfg.icon;
  const isConfirm = type === 'confirm';

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={!isConfirm ? onClose : undefined}
      />

      {/* Card */}
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Close button (hanya untuk non-confirm) */}
        {!isConfirm && (
          <button
            onClick={onClose}
            className="absolute right-3 top-3 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition z-10"
            aria-label="Tutup"
          >
            <X size={16} />
          </button>
        )}

        {/* Body */}
        <div className="px-6 pt-8 pb-6 flex flex-col items-center text-center">
          {/* Icon */}
          <div className={`mb-4 flex h-16 w-16 items-center justify-center rounded-full ${cfg.ring}`}>
            <Icon className={`h-8 w-8 ${cfg.iconColor}`} />
          </div>

          {/* Title */}
          {title && (
            <h3 className={`text-lg font-bold mb-2 ${cfg.titleColor}`}>{title}</h3>
          )}

          {/* Message */}
          {message && (
            <p className="text-sm text-gray-500 leading-relaxed">{message}</p>
          )}
        </div>

        {/* Footer */}
        <div className={`px-6 pb-6 flex gap-3 ${isConfirm ? 'flex-row' : 'flex-col'}`}>
          {isConfirm ? (
            <>
              <button
                onClick={onClose}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                {cancelText}
              </button>
              <button
                onClick={() => { onConfirm?.(); }}
                className={`flex-1 rounded-xl py-2.5 text-sm font-bold text-white shadow-md transition ${cfg.btnColor}`}
              >
                {confirmText}
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className={`w-full rounded-xl py-2.5 text-sm font-bold text-white shadow-md transition ${cfg.btnColor}`}
            >
              {okText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppModal;
