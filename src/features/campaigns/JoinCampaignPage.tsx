
import { useEffect, useState } from 'react';
import { joinCampaignWithInvite } from '../../infrastructure/supabase/invites';
import { Panel } from '../../ui/Panel';

export function JoinCampaignPage({
  token,
}: {
  token: string;
}) {
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function joinCampaign() {
      try {
        const campaignId = await joinCampaignWithInvite(token);

        if (!active) return;

        if (typeof campaignId !== 'string' || !campaignId) {
          throw new Error(
            'Não foi possível identificar a campanha deste convite.',
          );
        }

        window.location.hash = `#/campanha/${campaignId}`;
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível entrar na campanha.',
        );
      }
    }

    void joinCampaign();

    return () => {
      active = false;
    };
  }, [token]);

  if (error) {
    return (
      <Panel title="Convite indisponível">
        <p className="erro" role="alert">{error}</p>
        <a href="#/painel">Voltar ao painel</a>
      </Panel>
    );
  }

  return (
    <Panel title="Entrando na campanha...">
      <p>Validando seu convite e preparando sua próxima caçada.</p>
    </Panel>
  );
}
