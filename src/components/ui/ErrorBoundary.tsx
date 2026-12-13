// Isola falhas de renderização: um card quebrado não derruba o app.
// Sem isto, qualquer erro de reconciliação deixa a tela preta e sem pista.

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Nome mostrado na tela quando este bloco falha. */
  rotulo?: string;
}

interface State {
  erro: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { erro: null };

  static getDerivedStateFromError(erro: Error): State {
    return { erro };
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error(`[${this.props.rotulo ?? 'app'}] falhou:`, erro, info.componentStack);
  }

  render() {
    const { erro } = this.state;

    if (!erro) return this.props.children;

    return (
      <div className="rounded-vidro border border-red-400/30 bg-red-400/10 p-4">
        <p className="text-sm font-semibold text-red-200">
          Falhou ao renderizar: {this.props.rotulo ?? 'área sem nome'}.
        </p>
        <p className="tabular mt-1 break-words text-xs text-red-200/70">
          {erro.name}: {erro.message}
        </p>
        <button
          type="button"
          onClick={() => this.setState({ erro: null })}
          className="mt-3 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          Tentar de novo
        </button>
      </div>
    );
  }
}