import { cva } from 'class-variance-authority';

export const inputVariants = cva(
  'w-full rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none',
  {
    variants: {
      variant: {
        default: [
          'border border-zinc-300 dark:border-zinc-600',
          'bg-white dark:bg-zinc-800',
          'focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
          'disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:cursor-default',
        ],
        readonly: [
          'border border-zinc-200 dark:border-zinc-700',
          'bg-zinc-50 dark:bg-zinc-900',
          'text-zinc-500 dark:text-zinc-400 cursor-not-allowed',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export const textareaVariants = cva(
  'w-full rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 resize-none focus:outline-none',
  {
    variants: {
      variant: {
        default: [
          'border border-zinc-300 dark:border-zinc-600',
          'bg-white dark:bg-zinc-800',
          'focus:border-blue-500 focus:ring-1 focus:ring-blue-500',
          'disabled:border-transparent disabled:bg-transparent disabled:px-0 disabled:cursor-default disabled:resize-none',
        ],
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);
