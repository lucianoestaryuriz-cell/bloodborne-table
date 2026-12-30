
import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../../infrastructure/supabase/client';
import { Panel } from '../../ui/Panel';

interface Campaign {
  id: string;
  name: string;
  created_at: string;
}

interface MasterCampaign extends Campaign {
  invite_code: string;
}

interface Membership {
  campaign_id: string;
  role: string;
}

function gerarCodigo(): string {
  return crypto.randomUUID()
    .replace(/-/g, '')
    .slice(0, 8)
    .toUpperCase();
}

export function Dashboard() {
  const [campanhasMestre, setCampanhasMestre] = useState<MasterCampaign[]>([]);
  const [campanhasJogador, setCampanhasJogador] = useState<Campaign[]>([]);

  const [temPapelDeMestre, setTemPapelDeMestre] = useState(false);
  const [temPapelDeJogador, setTemPapelDeJogador] = useState(false);

  const [nome, setNome] = useState('');
  const [codigoConvite, setCodigoConvite] = useState('');

  const [nomeExibicao, setNomeExibicao] = useState('');
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [carregandoPerfil, setCarregandoPerfil] = useState(true);

  const [carregando, setCarregando] = useState(true);
  const [criando, setCriando] = useState(false);
  const [entrando, setEntrando] = useState(false);

  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  async function carregarPerfil() {
    setCarregandoPerfil(true);

    try {
      const {
        data: { user },
        error: usuarioErro,
      } = await supabase.auth.getUser();

      if (usuarioErro) throw usuarioErro;
      if (!user) throw new Error('Usuário não autenticado.');

      const { data, error } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      setNomeExibicao(data?.display_name ?? '');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar seu perfil.',
      );
    } finally {
      setCarregandoPerfil(false);
    }
  }

  async function salvarPerfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nomeLimpo = nomeExibicao.trim();

    if (!nomeLimpo) {
      setErro('Informe um nome para sua identificação.');
      return;
    }

    setErro('');
    setMensagem('');
    setSalvandoPerfil(true);

    try {
      const {
        data: { user },
        error: usuarioErro,
      } = await supabase.auth.getUser();

      if (usuarioErro) throw usuarioErro;
      if (!user) throw new Error('Usuário não autenticado.');

      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          display_name: nomeLimpo,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      setNomeExibicao(nomeLimpo);
      setMensagem('Nome de identificação atualizado!');
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar seu nome.',
      );
    } finally {
      setSalvandoPerfil(false);
    }
  }

  async function carregarCampanhas() {
    setCarregando(true);
    setErro('');

    try {
      const { data: participacoes, error: participacoesErro } =
        await supabase
          .from('memberships')
          .select('campaign_id, role');

      if (participacoesErro) throw participacoesErro;

      const memberships: Membership[] = participacoes ?? [];

      const idsMestre = memberships
        .filter((item) => item.role === 'master')
        .map((item) => item.campaign_id);

      const idsJogador = memberships
        .filter((item) => item.role === 'player')
        .map((item) => item.campaign_id);

      setTemPapelDeMestre(idsMestre.length > 0);
      setTemPapelDeJogador(idsJogador.length > 0);

      const { data: campanhas, error: campanhasErro } = await supabase
        .from('campaigns')
        .select('id, name, created_at')
        .order('created_at', { ascending: false });

      if (campanhasErro) throw campanhasErro;

      const todasCampanhas: Campaign[] = campanhas ?? [];

      const campanhasDoMestre = todasCampanhas.filter((campanha) =>
        idsMestre.includes(campanha.id),
      );

      const campanhasDoJogador = todasCampanhas.filter((campanha) =>
        idsJogador.includes(campanha.id),
      );

      if (idsMestre.length > 0) {
        const { data: codigos, error: codigosErro } = await supabase
          .from('campaigns')
          .select('id, invite_code')
          .in('id', idsMestre);

        if (codigosErro) throw codigosErro;

        const mapaCodigos = new Map(
          (codigos ?? []).map((item) => [item.id, item.invite_code]),
        );

        setCampanhasMestre(
          campanhasDoMestre.map((campanha) => ({
            ...campanha,
            invite_code: mapaCodigos.get(campanha.id) ?? '',
          })),
        );
      } else {
        setCampanhasMestre([]);
      }

      setCampanhasJogador(campanhasDoJogador);
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar as campanhas.',
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarCampanhas();
    void carregarPerfil();
  }, []);

  async function criarCampanha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro('');
    setMensagem('');
    setCriando(true);

    try {
      const {
        data: { user },
        error: usuarioErro,
      } = await supabase.auth.getUser();

      if (usuarioErro) throw usuarioErro;
      if (!user) throw new Error('Usuário não autenticado.');

      const { error: criacaoErro } = await supabase
        .from('campaigns')
        .insert({
          name: nome.trim(),
          owner_id: user.id,
          invite_code: gerarCodigo(),
        });

      if (criacaoErro) throw criacaoErro;

      setNome('');
      setMensagem('Campanha criada com sucesso!');

      await carregarCampanhas();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível criar a campanha.',
      );
    } finally {
      setCriando(false);
    }
  }

  async function entrarNaCampanha(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro('');
    setMensagem('');
    setEntrando(true);

    try {
      const codigo = codigoConvite.trim().toUpperCase();

      if (!codigo) {
        throw new Error('Informe o código de convite.');
      }

      const { data, error } = await supabase.rpc('join_campaign', {
        p_invite_code: codigo,
      });

      if (error) throw error;
      if (!data) {
        throw new Error('Não foi possível localizar a campanha.');
      }

      setCodigoConvite('');
      setMensagem('Você entrou na campanha com sucesso!');

      await carregarCampanhas();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar na campanha.',
      );
    } finally {
      setEntrando(false);
    }
  }

  const mostrarAreaMestre =
    temPapelDeMestre || (!temPapelDeMestre && !temPapelDeJogador);

  return (
    <div className="campanhas">
      <Panel title="Minha identificação">
        <p>
          Este é o nome que os outros participantes verão na campanha.
          Ele não altera o nome dos seus personagens.
        </p>

        <form onSubmit={salvarPerfil}>
          <label className="campo">
            Nome de exibição
            <input
              type="text"
              value={nomeExibicao}
              onChange={(event) => setNomeExibicao(event.target.value)}
              placeholder="Como deseja ser identificado?"
              maxLength={40}
              required
              disabled={carregandoPerfil || salvandoPerfil}
            />
          </label>

          <button
            className="botao"
            type="submit"
            disabled={
              carregandoPerfil ||
              salvandoPerfil ||
              !nomeExibicao.trim()
            }
          >
            {carregandoPerfil
              ? 'Carregando...'
              : salvandoPerfil
                ? 'Salvando...'
                : 'Salvar identificação'}
          </button>
        </form>
      </Panel>

      {mostrarAreaMestre && (
        <Panel title="Painel do Mestre">
          <p>Gerencie suas campanhas e convide jogadores para participar.</p>

          <form onSubmit={criarCampanha}>
            <label className="campo">
              Nome da campanha
              <input
                type="text"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                placeholder="Ex.: A Caçada de Yharnam"
                maxLength={80}
                required
              />
            </label>

            <button
              className="botao"
              type="submit"
              disabled={criando || !nome.trim()}
            >
              {criando ? 'Criando...' : 'Criar campanha'}
            </button>
          </form>

          <h3>Campanhas administradas</h3>

          {carregando ? (
            <p>Carregando campanhas...</p>
          ) : campanhasMestre.length === 0 ? (
            <p>Você ainda não criou nenhuma campanha.</p>
          ) : (
            <div>
              {campanhasMestre.map((campanha) => (
                <article key={campanha.id}>
                  <h3>
                    <a href={`#/campanha/${campanha.id}`}>
                      {campanha.name}
                    </a>
                  </h3>

                  <p>
                    Código de convite:{' '}
                    <strong>{campanha.invite_code || 'Indisponível'}</strong>
                  </p>

                  <button
                    className="botao"
                    type="button"
                    disabled={!campanha.invite_code}
                    onClick={() =>
                      void navigator.clipboard.writeText(campanha.invite_code)
                    }
                  >
                    Copiar código
                  </button>

                  <p>
                    <a href={`#/campanha/${campanha.id}`}>
                      Abrir campanha
                    </a>
                  </p>
                </article>
              ))}
            </div>
          )}
        </Panel>
      )}

      {temPapelDeJogador && (
        <Panel title="Área do Jogador">
          <p>Estas são as campanhas das quais você participa.</p>

          {carregando ? (
            <p>Carregando campanhas...</p>
          ) : campanhasJogador.length === 0 ? (
            <p>Você ainda não participa de nenhuma campanha.</p>
          ) : (
            <div>
              {campanhasJogador.map((campanha) => (
                <article key={campanha.id}>
                  <h3>
                    <a href={`#/campanha/${campanha.id}`}>
                      {campanha.name}
                    </a>
                  </h3>

                  <p>Você participa desta campanha como jogador.</p>

                  <a href={`#/campanha/${campanha.id}`}>
                    Abrir campanha
                  </a>
                </article>
              ))}
            </div>
          )}
        </Panel>
      )}

      <Panel title="Entrar em uma campanha">
        <p>Recebeu um código de convite? Digite-o abaixo para participar.</p>

        <form onSubmit={entrarNaCampanha}>
          <label className="campo">
            Código de convite
            <input
              type="text"
              value={codigoConvite}
              onChange={(event) => setCodigoConvite(event.target.value)}
              placeholder="Ex.: A7F29C1B"
              maxLength={8}
              required
            />
          </label>

          <button
            className="botao"
            type="submit"
            disabled={entrando || !codigoConvite.trim()}
          >
            {entrando ? 'Entrando...' : 'Entrar na campanha'}
          </button>
        </form>
      </Panel>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {mensagem && <p role="status">{mensagem}</p>}
    </div>
  );
}
