import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ModalShell } from './ModalShell';

// Baseline: 正常系が通る最小限の完全な状態
const baseProps = {
  isOpen: true,
  onClose: vi.fn(),
  title: 'テストモーダル',
};

describe('ModalShell', () => {
  describe('isOpen=true のとき', () => {
    it('dialog ロールと children が表示される', () => {
      render(
        <ModalShell {...baseProps}>
          <p>モーダル本文</p>
        </ModalShell>,
      );

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('モーダル本文')).toBeInTheDocument();
    });

    it('タイトルが表示される', () => {
      render(
        <ModalShell {...baseProps}>
          <p>本文</p>
        </ModalShell>,
      );

      expect(screen.getByText('テストモーダル')).toBeInTheDocument();
    });

    it('aria-modal="true" が設定されている', () => {
      render(
        <ModalShell {...baseProps}>
          <p>本文</p>
        </ModalShell>,
      );

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });

    it('aria-labelledby でタイトル要素が参照されている', () => {
      render(
        <ModalShell {...baseProps}>
          <p>本文</p>
        </ModalShell>,
      );

      const dialog = screen.getByRole('dialog');
      const labelledbyId = dialog.getAttribute('aria-labelledby');
      expect(labelledbyId).toBeTruthy();
      expect(document.getElementById(labelledbyId!)).toHaveTextContent('テストモーダル');
    });
  });

  describe('isOpen=false のとき', () => {
    it('ダイアログが表示されない', () => {
      render(
        <ModalShell {...baseProps} isOpen={false}>
          <p>本文</p>
        </ModalShell>,
      );

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('閉じる操作', () => {
    it('閉じるボタンをクリックすると onClose が呼ばれる', async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();

      render(
        <ModalShell {...baseProps} onClose={onClose}>
          <p>本文</p>
        </ModalShell>,
      );

      await user.click(screen.getByRole('button', { name: /閉じる/ }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('バックドロップをクリックすると onClose が呼ばれる', async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();

      const { container } = render(
        <ModalShell {...baseProps} onClose={onClose}>
          <p>本文</p>
        </ModalShell>,
      );

      const backdrop = container.querySelector('[aria-hidden="true"]') as HTMLElement;
      await user.click(backdrop);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('Escape キーを押すと onClose が呼ばれる', async () => {
      const onClose = vi.fn();
      const user = userEvent.setup();

      render(
        <ModalShell {...baseProps} onClose={onClose}>
          <p>本文</p>
        </ModalShell>,
      );

      await user.keyboard('{Escape}');
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('カスタム ariaLabelledBy', () => {
    it('ariaLabelledBy が指定された場合、aria-labelledby がその値になる', () => {
      render(
        <ModalShell {...baseProps} ariaLabelledBy="custom-label-id">
          <p>本文</p>
        </ModalShell>,
      );

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-labelledby', 'custom-label-id');
    });
  });

  describe('headerActions', () => {
    it('headerActions が表示される', () => {
      render(
        <ModalShell
          {...baseProps}
          headerActions={<button type="button">編集</button>}
        >
          <p>本文</p>
        </ModalShell>,
      );

      expect(screen.getByRole('button', { name: '編集' })).toBeInTheDocument();
    });
  });
});
