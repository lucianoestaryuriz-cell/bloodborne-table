import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../src/app/App';
import { sections } from '../src/app/sections';

const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const link = (name: string) => within(screen.getByRole('navigation')).getByRole('link', { name });

describe('navegação', () => {
  it('abre as nove seções e marca a atual', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(sections).toHaveLength(9);
for (const s of sections) {
  await screen.findByRole('link', { name: s.label });
  await user.click(link(s.label));
      await screen.findByRole('heading', { level: 1, name: s.label });
      expect(link(s.label).getAttribute('aria-current')).toBe('page');
    }
  });

  it('mantém a seção do endereço ao montar de novo', () => {
    window.location.hash = '#/mapas';
    render(<App />).unmount();
    render(<App />);
    expect(title()).toBe('Mapas');
  });

  it('usa o Painel para endereço desconhecido', () => {
    window.location.hash = '#/nada';
    render(<App />);
    expect(title()).toBe('Painel do Mestre');
  });

  it('o link de pular leva o foco ao conteúdo sem trocar a seção', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/npcs';
    render(<App />);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('main'));
    expect(title()).toBe('NPCs');
  });
});
