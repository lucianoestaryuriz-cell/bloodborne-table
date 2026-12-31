import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { ImageSlot } from '../src/ui/ImageSlot';
import { Panel } from '../src/ui/Panel';
import { SheetWindow } from '../src/ui/SheetWindow';
import { Tabs } from '../src/ui/Tabs';
import { TextField } from '../src/ui/fields';
import { AttributeMeter, ResourceMeter } from '../src/ui/meters';

const attr = (e: Element, name: string) => e.getAttribute(name);
const tab = (name: string) => screen.getByRole('tab', { name });

describe('componentes', () => {
  it('janela fecha pelo botão e por Esc', async () => {
    const user = userEvent.setup();
    const close = vi.fn();
    render(<SheetWindow title="Ficha" onClose={close}><input aria-label="x" /></SheetWindow>);
    await user.click(screen.getByRole('button', { name: 'Fechar ficha' }));
    await user.click(screen.getByRole('textbox'));
    await user.keyboard('{Escape}{Escape}'); // o primeiro só sai do campo
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('painel usa o título como nome', () => {
    render(<Panel title="Dados" level={3}>x</Panel>);
    expect(screen.getByRole('region', { name: 'Dados' })).toBeTruthy();
  });

  it('abas respondem a setas, Home e End', async () => {
    const user = userEvent.setup();
    render(<Tabs label="t" tabs={['A', 'B', 'C'].map((x) => ({ id: x, label: x, content: `conteúdo ${x}` }))} />);
    await user.tab();
    for (const [key, name] of [['ArrowRight', 'B'], ['End', 'C'], ['ArrowRight', 'A'], ['ArrowLeft', 'C'], ['Home', 'A']]) {
      await user.keyboard(`{${key}}`);
      expect(document.activeElement).toBe(tab(name));
      expect(attr(tab(name), 'aria-selected')).toBe('true');
      expect(screen.getByRole('tabpanel').textContent).toBe(`conteúdo ${name}`);
    }
  });

  it('campo liga rótulo, ajuda e erro; instâncias não repetem id', () => {
    render(<><TextField label="Nome" hint="Ajuda" error="Obrigatório" /><TextField label="Outro" /></>);
    const input = screen.getByLabelText('Nome');
    expect(attr(input, 'aria-invalid')).toBe('true');
    const text = attr(input, 'aria-describedby')!.split(' ').map((id) => document.getElementById(id)!.textContent);
    expect(text).toEqual(['Ajuda', 'Obrigatório']);
    expect(input.id).not.toBe(screen.getByLabelText('Outro').id);
  });

  it('atributo mostra o modificador ou um traço', () => {
    const { rerender } = render(<AttributeMeter label="Força" value={14} />);
    expect(screen.getByRole('group').textContent).toContain('+2');
    rerender(<AttributeMeter label="Força" value={21} />);
    expect(screen.getByRole('group').textContent).toContain('—');
  });

  it.each([[30, 24, '24'], [-3, 24, '0'], [5, 0, '0'], [NaN, 24, '0']])('recurso limita %s de %s', (current, max, now) => {
    render(<ResourceMeter label="PV" current={current} max={max} />);
    expect(attr(screen.getByRole('meter'), 'aria-valuenow')).toBe(now);
  });

  it('imagem ausente ou quebrada mostra o espaço reservado', () => {
    const { rerender } = render(<ImageSlot alt="Retrato" />);
    expect(screen.getByRole('img', { name: 'Retrato (sem imagem)' })).toBeTruthy();
    rerender(<ImageSlot alt="Retrato" src="nao-existe.png" />);
    fireEvent.error(screen.getByRole('img', { name: 'Retrato' }));
    expect(screen.getByRole('img', { name: 'Retrato (sem imagem)' })).toBeTruthy();
  });

  it('rota de desenvolvimento abre a demonstração sem décimo item no menu', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/dev/componentes';
    render(<App />);
    await screen.findByRole('link', { name: 'Mapas' });
    expect(screen.getByRole('navigation').querySelectorAll('a')).toHaveLength(9);
    await user.click(screen.getByRole('button', { name: 'Fechar ficha' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abrir ficha' }));
  });
});
