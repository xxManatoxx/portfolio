'use client';

import { useCallback, useEffect, useId } from 'react';

type ModalSize = 'sm' | 'md' | 'lg';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: ModalSize;
  ariaLabelledBy?: string;
  /** ヘッダー右側に配置するカスタムアクション（閉じるボタンの左） */
  headerActions?: React.ReactNode;
  /** 閉じるボタンの aria-label（i18n 対応用。デフォルト: "閉じる"） */
  closeLabel?: string;
}

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'md:max-w-md',
  md: 'md:max-w-2xl',
  lg: 'md:max-w-4xl',
};

export function ModalShell({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  ariaLabelledBy,
  headerActions,
  closeLabel = '閉じる',
}: ModalShellProps) {
  const generatedId = useId();
  const titleId = ariaLabelledBy ?? `modal-title-${generatedId}`;

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) return;

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <>
      {/* バックドロップ */}
      <div
        className="fixed inset-0 z-40 bg-black/40"
        aria-hidden="true"
        onClick={onClose}
      />

      {/* モーダル本体 */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={[
          // モバイル: フルスクリーン
          'fixed inset-0 z-50 flex flex-col bg-white dark:bg-zinc-900',
          // PC: 中央オーバーレイ
          `md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[90vh] md:w-full ${SIZE_CLASSES[size]} md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:shadow-2xl`,
        ].join(' ')}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-700 px-4 py-3 md:px-6">
          <h2
            id={ariaLabelledBy ? undefined : titleId}
            className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {title}
          </h2>
          <div className="flex items-center gap-2">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 dark:text-zinc-400 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </button>
          </div>
        </div>

        {/* コンテンツ（スクロール可能） */}
        <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6">
          {children}
        </div>
      </div>
    </>
  );
}
