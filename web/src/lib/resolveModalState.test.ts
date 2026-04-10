import { describe, expect, it } from 'vitest';

import { resolveModalState } from './resolveModalState';

describe('resolveModalState', () => {
  describe('edit パラメータが存在する場合', () => {
    it('edit モードでモーダルが開く', () => {
      const result = resolveModalState({ edit: 'item-123' });

      expect(result).toEqual({
        isOpen: true,
        mode: 'edit',
        itemGroupId: 'item-123',
      });
    });
  });

  describe('item パラメータが存在する場合', () => {
    it('view モードでモーダルが開く', () => {
      const result = resolveModalState({ item: 'item-456' });

      expect(result).toEqual({
        isOpen: true,
        mode: 'view',
        itemGroupId: 'item-456',
      });
    });
  });

  describe('action=new の場合', () => {
    it('create モードでモーダルが開く', () => {
      const result = resolveModalState({ action: 'new' });

      expect(result).toEqual({
        isOpen: true,
        mode: 'create',
        defaultDate: undefined,
      });
    });

    it('date パラメータがあればデフォルト日付が設定される', () => {
      const result = resolveModalState({ action: 'new', date: '2026-04-10' });

      expect(result).toEqual({
        isOpen: true,
        mode: 'create',
        defaultDate: '2026-04-10',
      });
    });
  });

  describe('パラメータが空の場合', () => {
    it('モーダルが閉じた状態を返す', () => {
      const result = resolveModalState({});

      expect(result).toEqual({
        isOpen: false,
        mode: 'create',
      });
    });
  });

  describe('優先順位', () => {
    it('edit は item より優先される', () => {
      const result = resolveModalState({ edit: 'edit-id', item: 'item-id' });

      expect(result.mode).toBe('edit');
      expect(result.itemGroupId).toBe('edit-id');
    });

    it('item は action=new より優先される', () => {
      const result = resolveModalState({ item: 'item-id', action: 'new' });

      expect(result.mode).toBe('view');
      expect(result.itemGroupId).toBe('item-id');
    });
  });
});
