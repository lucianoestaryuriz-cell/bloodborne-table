import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { SheetWindow } from '../src/ui/SheetWindow';
import css from '../src/styles/fonts.css?raw';

const broken = vi.hoisted(() => ({ on: false }));
vi.mock('../src/features/dashboard/Dashboard', () => ({
  Dashboard: () => {
    if (broken.on) throw new Error('falha de teste');
    return <p>painel ok</p>;
  },
}));

const focused = () => document.activeElement;

describe('bloco 3', () => {
  it('o primeiro Esc sai do campo sem perder dados; o segundo fecha', async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(<SheetWindow title="F" onClose={close}><input aria-label="nome" /><textarea aria-label="bio" /></SheetWindow>);
    for (const name of ['nome', 'bio']) {
      const field = screen.getByRole<HTMLInputElement>('textbox', { name });
      await user.type(field, 'Irmã');
      await user.keyboard('{Escape}');
      expect(focused()).not.toBe(field);
      expect(field.value).toBe('Irmã');
    }
    expect(close).not.toHaveBeenCalled();
    fireEvent.keyDown(focused()!, { key: 'Escape', repeat: true });
    expect(close).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('fechar e reabrir a demonstração mantém o texto e devolve o foco', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/dev/componentes';
    render(<App />);
    await user.type(screen.getByLabelText('Biografia'), 'Caçador de São João');
    await user.keyboard('{Escape}{Escape}');
    const reopen = screen.getByRole('button', { name: 'Abrir ficha' });
    expect(focused()).toBe(reopen);
    await user.click(reopen);
    expect(screen.getByLabelText<HTMLTextAreaElement>('Biografia').value).toBe('Caçador de São João');
    expect(focused()?.className).toBe('janela-corpo');
  });

  it('leva o foco ao título só ao trocar de seção', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(focused()).toBe(document.body);
    await screen.findByRole('link', { name: 'Mapas' });
    await user.click(screen.getByRole('link', { name: 'Mapas' }));
    const heading = await screen.findByRole('heading', { level: 1, name: 'Mapas' });
    expect(focused()).toBe(heading);
  });

  it('falha no conteúdo mantém o menu e permite recuperar', async () => {
    const user = userEvent.setup();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    broken.on = true;
    render(<App />);
    expect(screen.getByRole('alert')).toBeTruthy();
    await screen.findByRole('link', { name: 'Mapas' });
    expect(screen.getByRole('navigation').querySelectorAll('a')).toHaveLength(9);
    await user.click(screen.getByRole('link', { name: 'NPCs' }));
    await screen.findByRole('heading', { level: 1, name: 'NPCs' });
    expect(screen.queryByRole('alert')).toBeNull();
    broken.on = false;
    await user.click(screen.getByRole('link', { name: 'Painel do Mestre' }));
    expect(await screen.findByText('painel ok')).toBeTruthy();
    log.mockRestore();
  });

  it('as fontes cobrem os caracteres do português', () => {
    const ranges = [...css.matchAll(/unicode-range:\s*([^;]+);/g)].flatMap((m) => m[1].split(','))
      .map((r) => r.trim().slice(2).split('-').map((h) => parseInt(h, 16)));
    for (const c of 'aAzZ09áàâãçéêíóôõúüÁÀÂÃÇÉÊÍÓÔÕÚÜºª“”‘’—–…') {
      const code = c.codePointAt(0)!;
      expect(ranges.some(([a, b = a]) => code >= a && code <= b), c).toBe(true);
    }
  });
});
