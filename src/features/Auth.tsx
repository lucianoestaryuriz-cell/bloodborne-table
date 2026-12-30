
import { useState, type FormEvent } from 'react';
import { supabase } from '../infrastructure/supabase/client';

export function Auth() {
  const [modo, setModo] = useState<'login' | 'cadastro'>('login');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro('');
    setMensagem('');
    setCarregando(true);

    try {
      if (modo === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha,
        });

        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: senha,
        });

        if (error) throw error;

        if (!data.session) {
          setMensagem(
            'Cadastro realizado! Confira seu e-mail para confirmar a conta.',
          );
        }
      }
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : 'Não foi possível realizar a operação.',
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth">
      <section className="painel auth-painel">
        <p className="auth-marca">Bloodborne Table</p>
        <h1>{modo === 'login' ? 'Retornar à caçada' : 'Iniciar jornada'}</h1>

        <p>
          {modo === 'login'
            ? 'Entre em sua conta para acessar sua campanha.'
            : 'Crie sua conta para participar de uma campanha.'}
        </p>

        <form onSubmit={enviarFormulario}>
          <label className="campo">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="campo">
            Senha
            <input
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              autoComplete={
                modo === 'login' ? 'current-password' : 'new-password'
              }
              minLength={6}
              required
            />
            <small>Mínimo de 6 caracteres.</small>
          </label>

          {erro && <p className="erro" role="alert">{erro}</p>}
          {mensagem && <p role="status">{mensagem}</p>}

          <button className="botao" type="submit" disabled={carregando}>
            {carregando
              ? 'Aguarde...'
              : modo === 'login'
                ? 'Entrar'
                : 'Criar conta'}
          </button>
        </form>

        <div className="auth-alternar">
          {modo === 'login' ? (
            <p>
              Ainda não tem conta?{' '}
              <button type="button" onClick={() => setModo('cadastro')}>
                Criar conta
              </button>
            </p>
          ) : (
            <p>
              Já possui uma conta?{' '}
              <button type="button" onClick={() => setModo('login')}>
                Fazer login
              </button>
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
