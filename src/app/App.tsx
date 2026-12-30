
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';

import { Catalog } from '../features/catalog/Catalog';
import { CatalogItemPage } from '../features/catalog/CatalogItemPage';

import { Dashboard } from '../features/dashboard/Dashboard';
import { Demo } from '../features/demo/Demo';
import { Hunters } from '../features/hunters/Hunters';
import { Auth } from '../features/Auth';
import { Panel } from '../ui/Panel';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { AppShell } from './AppShell';
import { useHashRoute } from './useHashRoute';
import { CampaignProvider } from './CampaignContext';

import { supabase } from '../infrastructure/supabase/client';
import { CampaignPage } from '../features/campaigns/CampaignPage';
import { JoinCampaignPage } from '../features/campaigns/JoinCampaignPage';
import { Maps } from '../features/maps/Maps';

export function App() {
  const current = useHashRoute();

  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, sessionAtual) => {
      if (ativo) {
        setSession(sessionAtual);
        setCarregando(false);
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!ativo) return;

      if (error) {
        console.error('Erro ao recuperar sessão:', error);
      }

      setSession(data.session);
      setCarregando(false);
    });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  if (carregando) {
    return (
      <main className="auth">
        <p>Preparando a próxima caçada...</p>
      </main>
    );
  }

  if (!session) {
    return <Auth />;
  }

  const campaignId = current.startsWith('campanha:')
    ? current.slice('campanha:'.length)
    : null;

  const inviteToken = current.startsWith('entrar:')
    ? current.slice('entrar:'.length)
    : null;

  return (
    <CampaignProvider campaignId={campaignId}>
      <AppShell current={current}>
        <ErrorBoundary key={current}>
          {import.meta.env.DEV && current === 'demo' ? (
            <Demo />
          ) : inviteToken ? (
            <JoinCampaignPage token={inviteToken} />
          ) : campaignId ? (
            <CampaignPage campaignId={campaignId} />
          ) : current.startsWith('catalogo-item:') ? (
            <CatalogItemPage
              itemId={current.slice('catalogo-item:'.length)}
            />
          ) : current === 'painel' ? (
            <Dashboard />
          ) : current === 'cacadores' ? (
            <Hunters />
          ) : current === 'catalogo' ? (
            <Catalog />
          ) : current === 'mapas' ? (
            <Maps />
          ) : (
            <Panel>
              <p>
                Esta seção ainda não tem conteúdo. Ela será construída nas
                próximas etapas.
              </p>
            </Panel>
          )}
        </ErrorBoundary>
      </AppShell>
    </CampaignProvider>
  );
}
