
import { useState } from 'react';
import { RACES } from '../../domain/hunter/hunterOptions';
import './character-creator.css';

type Props = {
  onClose: () => void;
  onCreate: (name: string) => void;
};

const STEPS = [
  'Identidade',
  'Origem',
  'Atributos',
  'Aparência',
  'Revisão',
];

export function CharacterCreator({ onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [race, setRace] = useState('');
  const [step, setStep] = useState(0);

  function nextStep() {
    if (step === 0 && (!name.trim() || !race)) return;

    if (step < STEPS.length - 1) {
      setStep((current) => current + 1);
    }
  }

  function previousStep() {
    if (step > 0) {
      setStep((current) => current - 1);
    }
  }

  function confirmCreation() {
    const cleanName = name.trim();

    if (!cleanName || !race) return;

    onCreate(cleanName);
  }

  return (
    <main className="criador-personagem">
      <header className="criador-topo">
        <div>
          <span className="criador-subtitulo">
            A CAÇADA COMEÇA
          </span>
          <h1>Ateliê do Caçador</h1>
          <p>Forje sua identidade antes de entrar em Yharnam.</p>
        </div>

        <button type="button" className="botao" onClick={onClose}>
          Sair
        </button>
      </header>

      <nav className="criador-etapas">
        {STEPS.map((item, index) => (
          <div
            key={item}
            className={`criador-etapa ${
              index === step ? 'ativa' : ''
            } ${index < step ? 'concluida' : ''}`}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{item}</strong>
          </div>
        ))}
      </nav>

      <section className="criador-conteudo">
        <div className="criador-painel">
          <span className="criador-subtitulo">
            REGISTRO DE CAÇADORES
          </span>

          <div className="criador-retrato">
            <span>✦</span>
            <strong>{name.trim() || 'Novo Caçador'}</strong>
            <small>{race || 'Identidade desconhecida'}</small>
          </div>

          <p className="criador-legenda">
            Sua história ainda não foi escrita.
          </p>
        </div>

        <aside className="criador-opcoes">
          <span className="criador-subtitulo">
            ETAPA {String(step + 1).padStart(2, '0')}
          </span>

          <h2>{STEPS[step]}</h2>

          {step === 0 && (
            <>
              <p>
                Escolha o nome e a raça daquele que enfrentará
                a noite de Yharnam.
              </p>

              <label htmlFor="nome-cacador">
                Nome do caçador
              </label>

              <input
                id="nome-cacador"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Digite o nome..."
                maxLength={100}
              />

              <label htmlFor="raca-cacador">
                Raça
              </label>

              <select
                id="raca-cacador"
                value={race}
                onChange={(event) => setRace(event.target.value)}
              >
                <option value="">Escolha uma raça...</option>
                {RACES.map((option) => (
                  <option key={option.id} value={option.name}>
                    {option.name}
                  </option>
                ))}
              </select>
            </>
          )}

          {step > 0 && (
            <p>
              Esta etapa será construída em seguida.
              Suas escolhas anteriores serão preservadas.
            </p>
          )}

          <div className="criador-navegacao">
            {step > 0 && (
              <button
                type="button"
                className="botao"
                onClick={previousStep}
              >
                Voltar
              </button>
            )}

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                className="botao"
                disabled={step === 0 && (!name.trim() || !race)}
                onClick={nextStep}
              >
                Próxima etapa
              </button>
            ) : (
              <button
                type="button"
                className="botao"
                onClick={confirmCreation}
              >
                Confirmar criação
              </button>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
