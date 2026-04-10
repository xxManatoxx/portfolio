import { useId } from 'react';

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (inputProps: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby': string | undefined;
  }) => React.ReactNode;
}

/**
 * フォームフィールドの共通ラッパー。
 * label/input の明示的紐づけ・aria-invalid・aria-describedby・aria-live を一括提供する。
 * shadcn/ui 導入時はこのコンポーネントを shadcn/ui の Form 系コンポーネントに置き換える。
 */
export function FormField({ label, required = false, error, hint, children }: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy =
    [error ? errorId : undefined, hint ? hintId : undefined].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
      >
        {label}
        {required && (
          <>
            <span className="ml-1 text-red-500" aria-hidden="true">
              *
            </span>
            <span className="sr-only">（必須）</span>
          </>
        )}
      </label>

      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy })}

      {hint && !error && (
        <p id={hintId} className="mt-1 text-xs text-zinc-500">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} aria-live="polite" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
