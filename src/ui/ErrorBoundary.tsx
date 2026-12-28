import { Component, type ReactNode } from 'react';

/** Contém falhas de renderização da área que envolve; o resto da tela continua. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="painel">
        <p>Não foi possível mostrar esta seção. Escolha outra no menu ou tente de novo.</p>
        <button type="button" className="botao" onClick={() => this.setState({ failed: false })}>Tentar de novo</button>
      </div>
    );
  }
}
