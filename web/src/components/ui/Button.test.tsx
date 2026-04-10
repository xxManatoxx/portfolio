import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button';

describe('Button', () => {
  describe('表示', () => {
    it('ラベルテキストがボタンとして表示される', () => {
      render(<Button label="Click me" />);

      expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
    });
  });

  describe('クリックイベント', () => {
    it('クリック時に onClick が呼ばれる', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();
      render(<Button label="Submit" onClick={handleClick} />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('disabled 状態ではクリックしてもイベントが発火しない', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();
      render(<Button label="Submit" onClick={handleClick} disabled />);

      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('HTML 属性の透過', () => {
    it('type 属性が透過される', () => {
      render(<Button label="Send" type="submit" />);

      expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute('type', 'submit');
    });

    it('aria-label が透過される', () => {
      render(<Button label="X" aria-label="Close dialog" />);

      expect(screen.getByRole('button', { name: 'Close dialog' })).toBeInTheDocument();
    });

    it('disabled 属性が透過される', () => {
      render(<Button label="Submit" disabled />);

      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    });
  });

  describe('デフォルト値', () => {
    it('type 未指定時は button 型になる', () => {
      render(<Button label="Default" />);

      expect(screen.getByRole('button', { name: 'Default' })).toHaveAttribute('type', 'button');
    });
  });
});
