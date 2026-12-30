
import { useEffect, useState } from 'react';

import { supabase } from '../../infrastructure/supabase/client';
import { Panel } from '../../ui/Panel';
import type { HunterRecord } from '../../domain/hunter/hunter';
import { listCampaignHunters } from '../../infrastructure/supabase/hunters';
import { HunterSheet } from '../hunters/HunterSheet';
import { getHunter } from '../../infrastructure/database/hunters';
import { CampaignMaps } from './CampaignMaps';
import {
  createCampaignInvite,
  listCampaignInvites,
  revokeCampaignInvite,
  type CampaignInvite,
} from '../../infrastructure/supabase/invites';

interface Campaign {
  id: string;
  name: string;
  created_at: string;
}

interface Membership {
  user_id: string;
  role: string;
}

interface Participant {
  user_id: string;
  role: string;
  display_name: string;
}

interface Profile {
  id: string;
  display_name: string;
}

export function CampaignPage({
  campaignId,
}: {
  campaignId: string;
}) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [myRole, setMyRole] = useState('');
  const [myUserId, setMyUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [invites, setInvites] = useState<CampaignInvite[]>([]);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [newInviteLink, setNewInviteLink] = useState('');
  const [copyMessage, setCopyMessage] = useState('');

  const [hunters, setHunters] = useState<{
    id: string;
    name: string;
    owner_id: string;
    system: HunterRecord['system'];
  }[]>([]);

  const [selectedHunter, setSelectedHunter] =
    useState<HunterRecord | null>(null);

  const [selectedHunterOwnerId, setSelectedHunterOwnerId] =
    useState('');

  async function openHunter(hunter: {
    id: string;
    name: string;
    owner_id: string;
    system: HunterRecord['system'];
  }) {
    const localHunter = await getHunter(hunter.id);

    const record: HunterRecord = {
      id: hunter.id,
      name: hunter.name,
      portrait: localHunter?.portrait ?? null,
      system: hunter.system,
    };

    setSelectedHunter(record);
    setSelectedHunterOwnerId(hunter.owner_id);
  }

  async function loadInvites() {
    setInviteLoading(true);
    setInviteError('');

    try {
      const inviteList = await listCampaignInvites(campaignId);
      setInvites(inviteList);
    } catch (err) {
      setInviteError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os convites.',
      );
    } finally {
      setInviteLoading(false);
    }
  }

  async function handleCreateInvite() {
    setInviteLoading(true);
    setInviteError('');
    setCopyMessage('');

    try {
      const invite = await createCampaignInvite(campaignId);

      const link =
        `${window.location.origin}/#/entrar?token=${encodeURIComponent(invite.token)}`;

      setNewInviteLink(link);

      await loadInvites();
    } catch (err) {
      setInviteError(
        err instanceof Error
          ? err.message
          : 'Não foi possível criar o convite.',
      );
    } finally {
      setInviteLoading(false);
    }
  }

  async function handleCopyInvite() {
    try {
      await navigator.clipboard.writeText(newInviteLink);
      setCopyMessage('Link copiado com sucesso!');
    } catch {
      setCopyMessage(
        'Não foi possível copiar automaticamente. Selecione e copie o link.',
      );
    }
  }

  async function handleRevokeInvite(inviteId: string) {
    setInviteLoading(true);
    setInviteError('');

    try {
      await revokeCampaignInvite(inviteId);
      setNewInviteLink('');
      setCopyMessage('');
      await loadInvites();
    } catch (err) {
      setInviteError(
        err instanceof Error
          ? err.message
          : 'Não foi possível revogar o convite.',
      );
    } finally {
      setInviteLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadCampaign() {
      setLoading(true);
      setError('');

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          throw new Error('Você precisa estar conectado.');
        }

        const { data: campaignData, error: campaignError } =
          await supabase
            .from('campaigns')
            .select('id, name, created_at')
            .eq('id', campaignId)
            .maybeSingle();

        if (campaignError) throw campaignError;

        if (!campaignData) {
          throw new Error('Campanha não encontrada ou sem acesso.');
        }

        const { data: memberships, error: membershipError } =
          await supabase
            .from('memberships')
            .select('user_id, role')
            .eq('campaign_id', campaignId);

        if (membershipError) throw membershipError;

        const memberList = (memberships ?? []) as Membership[];

        const myMembership = memberList.find(
          (member) => member.user_id === user.id,
        );

        if (!myMembership) {
          throw new Error('Você não participa desta campanha.');
        }

        const hunterList = await listCampaignHunters(campaignId);

        const userIds = memberList.map(
          (member) => member.user_id,
        );

        const { data: profiles, error: profilesError } =
          await supabase
            .from('profiles')
            .select('id, display_name')
            .in('id', userIds);

        if (profilesError) throw profilesError;

        const profileList = (profiles ?? []) as Profile[];

        const profileMap = new Map(
          profileList.map((profile) => [
            profile.id,
            profile.display_name,
          ]),
        );

        if (!active) return;

        setCampaign(campaignData as Campaign);
        setMyRole(myMembership.role);
        setMyUserId(user.id);
        setHunters(hunterList);

        setParticipants(
          memberList.map((member) => ({
            user_id: member.user_id,
            role: member.role,
            display_name:
              profileMap.get(member.user_id) ??
              'Caçador sem identificação',
          })),
        );

        if (myMembership.role === 'master') {
          try {
            const inviteList = await listCampaignInvites(campaignId);

            if (!active) return;

            setInvites(inviteList);
          } catch (err) {
            if (!active) return;

            setInviteError(
              err instanceof Error
                ? err.message
                : 'Não foi possível carregar os convites.',
            );
          }
        }
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar a campanha.',
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadCampaign();

    return () => {
      active = false;
    };
  }, [campaignId]);

  if (loading) {
    return (
      <Panel title="Carregando campanha...">
        <p>Preparando os registros da caçada...</p>
      </Panel>
    );
  }

  if (error || !campaign) {
    return (
      <Panel title="Campanha indisponível">
        <p className="erro" role="alert">
          {error || 'Não foi possível encontrar esta campanha.'}
        </p>

        <a href="#/painel">Voltar ao painel</a>
      </Panel>
    );
  }

  const mestres = participants.filter(
    (participant) => participant.role === 'master',
  );

  const jogadores = participants.filter(
    (participant) => participant.role !== 'master',
  );

  return (
    <div className="campanhas">
      <CampaignMaps />

      <Panel title={campaign.name}>
        <p>
          Sua função:{' '}
          <strong>
            {myRole === 'master' ? 'Mestre' : 'Jogador'}
          </strong>
        </p>

        <p>
          Criada em:{' '}
          {new Date(campaign.created_at).toLocaleDateString('pt-BR')}
        </p>

        <a href="#/painel">Voltar ao painel</a>
      </Panel>

      {myRole === 'master' && (
        <Panel title="Convites para jogadores">
          <p>
            Gere um link para permitir que jogadores entrem nesta
            campanha. Cada convite é válido por 7 dias.
          </p>

          <button
            type="button"
            onClick={() => void handleCreateInvite()}
            disabled={inviteLoading}
          >
            {inviteLoading ? 'Aguarde...' : '＋ Criar convite'}
          </button>

          {inviteError && (
            <p className="erro" role="alert">
              {inviteError}
            </p>
          )}

          {newInviteLink && (
            <div>
              <p>Novo link de convite:</p>

              <input
                type="text"
                readOnly
                value={newInviteLink}
              />

              <button
                type="button"
                onClick={() => void handleCopyInvite()}
              >
                Copiar link
              </button>

              {copyMessage && <p>{copyMessage}</p>}
            </div>
          )}

          <h3>Convites existentes</h3>

          {invites.map((invite) => (
            <div key={invite.id}>
              <p>
                Criado em:{' '}
                {new Date(invite.createdAt).toLocaleDateString('pt-BR')}
              </p>

              <p>
                Expira em:{' '}
                {new Date(invite.expiresAt).toLocaleDateString('pt-BR')}
              </p>

              {invite.revokedAt ? (
                <p>Convite revogado</p>
              ) : new Date(invite.expiresAt) <= new Date() ? (
                <p>Convite expirado</p>
              ) : (
                <button
                  type="button"
                  disabled={inviteLoading}
                  onClick={() => void handleRevokeInvite(invite.id)}
                >
                  Revogar convite
                </button>
              )}
            </div>
          ))}

          {!inviteLoading && invites.length === 0 && (
            <p>Nenhum convite criado ainda.</p>
          )}

          {inviteLoading && <p>Carregando convites...</p>}
        </Panel>
      )}

      <Panel title="Participantes da campanha">
        <p>
          {participants.length}{' '}
          {participants.length === 1
            ? 'participante'
            : 'participantes'}{' '}
          na campanha.
        </p>

        <div className="lista-participantes">
          {mestres.map((participant) => (
            <article
              key={participant.user_id}
              className="participante participante-mestre"
            >
              <div className="participante-avatar">♛</div>

              <div className="participante-info">
                <h3>{participant.display_name}</h3>

                <p className="participante-funcao">
                  Mestre da campanha
                </p>

                <span className="participante-funcao">
                  MESTRE
                </span>

                {participant.user_id === myUserId && (
                  <small>Esta é sua conta</small>
                )}
              </div>
            </article>
          ))}

          {jogadores.map((participant, index) => (
            <article
              key={participant.user_id}
              className="participante"
            >
              <div className="participante-avatar">
                {index + 1}
              </div>

              <div className="participante-info">
                <h3>{participant.display_name}</h3>

                <p className="participante-funcao">
                  Participante da caçada
                </p>

                <span className="participante-funcao">
                  JOGADOR
                </span>

                {participant.user_id === myUserId && (
                  <small>Esta é sua conta</small>
                )}
              </div>
            </article>
          ))}
        </div>

        {participants.length === 0 && (
          <p>Nenhum participante encontrado.</p>
        )}
      </Panel>

      <Panel title="Caçadores da campanha">
        {hunters.length === 0 ? (
          <p>Nenhum caçador foi criado nesta campanha.</p>
        ) : (
          <div className="lista-participantes">
            {hunters.map((hunter) => (
              <button
                type="button"
                className="participante"
                key={hunter.id}
                onClick={() => void openHunter(hunter)}
              >
                <strong>{hunter.name}</strong>
                <span> Abrir ficha →</span>
              </button>
            ))}
          </div>
        )}
      </Panel>

      {selectedHunter && (
        <div className="ficha-campanha">
          <p>
            {selectedHunterOwnerId === myUserId
              ? 'Sua ficha'
              : 'Ficha de outro participante'}
          </p>

          <HunterSheet
            hunter={selectedHunter}
            onSave={async () => {
              throw new Error(
                'O salvamento pela campanha ainda está sendo integrado.',
              );
            }}
            onClose={() => {
              setSelectedHunter(null);
              setSelectedHunterOwnerId('');
            }}
            readOnly
          />
        </div>
      )}
    </div>
  );
}
