import { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      onClick={onClose}
    >
      <div className="flex items-center justify-center min-h-screen px-4 py-4">
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
          aria-hidden="true"
        />

        <div
          className="relative bg-white rounded-lg text-left overflow-hidden shadow-2xl transform transition-all w-full max-w-[50rem] flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white px-6 pt-6 flex-shrink-0">
            <div className="flex justify-between items-center pb-4">
              <h3 className="text-xl font-normal text-gray-900">{title}</h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:bg-gray-100 rounded-full p-1 focus:outline-none transition-colors"
                type="button"
              >
                <span className="sr-only">Закрыть</span>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
          <div className="px-6 overflow-y-auto flex-1 min-h-0">
            {children}
          </div>
          {footer && (
            <div className="bg-gray-50 px-6 py-4 border-t flex-shrink-0">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

