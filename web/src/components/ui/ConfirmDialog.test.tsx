import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmDialog } from './ConfirmDialog';

// Baseline: 正常系が通る最小限の完全な状態
const baseProps = {
  isOpen: true,
  title: '確認',
  message: '本当に実行しますか？',
  confirmLabel: 'はい',
  cancelLabel: 'いいえ',
  onConfirm: vi.fn(),
  onCancel: vi.fn(),
};

describe('ConfirmDialog', () => {
  describe('isOpen=true のとき', () => {
    it('タイトル・メッセージ・ボタンが表示される', () => {
      render(<ConfirmDialog {...baseProps} />);

      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
      expect(screen.getByText('確認')).toBeInTheDocument();
      expect(screen.getByText('本当に実行しますか？')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'はい' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'いいえ' })).toBeInTheDocument();
    });

    it('aria-modal="true" が設定されている', () => {
      render(<ConfirmDialog {...baseProps} />);

      expect(screen.getByRole('alertdialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('aria-labelledby と aria-describedby が設定されている', () => {
      render(<ConfirmDialog {...baseProps} />);

      const dialog = screen.getByRole('alertdialog');
      const labelledbyId = dialog.getAttribute('aria-labelledby');
      const describedbyId = dialog.getAttribute('aria-describedby');

      expect(labelledbyId).toBeTruthy();
      expect(describedbyId).toBeTruthy();
      expect(document.getElementById(labelledbyId!)).toHaveTextContent('確認');
      expect(document.getElementById(describedbyId!)).toHaveTextContent('本当に実行しますか？');
    });
  });

  describe('isOpen=false のとき', () => {
    it('ダイアログが表示されない', () => {
      render(<ConfirmDialog {...baseProps} isOpen={false} />);

      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
  });

  describe('ボタン操作', () => {
    it('確認ボタンをクリックすると onConfirm が呼ばれる', async () => {
      const onConfirm = vi.fn();
      const user = userEvent.setup();

      render(<ConfirmDialog {...baseProps} onConfirm={onConfirm} />);
      await user.click(screen.getByRole('button', { name: 'はい' }));

      expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('キャンセルボタンをクリックすると onCancel が呼ばれる', async () => {
      const onCancel = vi.fn();
      const user = userEvent.setup();

      render(<ConfirmDialog {...baseProps} onCancel={onCancel} />);
      await user.click(screen.getByRole('button', { name: 'いいえ' }));

      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('キーボード操作', () => {
    it('Escape キーを押すと onCancel が呼ばれる', async () => {
      const onCancel = vi.fn();
      const user = userEvent.setup();

      render(<ConfirmDialog {...baseProps} onCancel={onCancel} />);
      await user.keyboard('{Escape}');

      expect(onCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe('バックドロップ', () => {
    it('バックドロップをクリックしてもコールバックは呼ばれない', async () => {
      const onCancel = vi.fn();
      const onConfirm = vi.fn();
      const user = userEvent.setup();

      const { container } = render(
        <ConfirmDialog {...baseProps} onCancel={onCancel} onConfirm={onConfirm} />,
      );

      // バックドロップ要素（aria-hidden="true" の最初の子要素）をクリック
      const backdrop = container.querySelector('[aria-hidden="true"]') as HTMLElement;
      await user.click(backdrop);

      expect(onCancel).not.toHaveBeenCalled();
      expect(onConfirm).not.toHaveBeenCalled();
    });
  });

  describe('variant', () => {
    it('variant="danger" のとき確認ボタンに danger スタイルが適用される', () => {
      render(<ConfirmDialog {...baseProps} variant="danger" />);

      const confirmButton = screen.getByRole('button', { name: 'はい' });
      expect(confirmButton).toHaveClass('bg-red-600');
    });

    it('variant 未指定のとき確認ボタンにデフォルトスタイルが適用される', () => {
      render(<ConfirmDialog {...baseProps} />);

      const confirmButton = screen.getByRole('button', { name: 'はい' });
      expect(confirmButton).toHaveClass('bg-blue-600');
    });
  });
});
