import React from "react";

// Evita a tela branca: se algum componente quebrar durante a renderização,
// mostra um aviso com opção de recarregar em vez de derrubar o site inteiro.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Erro inesperado na interface:", error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const isEnglish =
      typeof document !== "undefined" && document.documentElement.lang === "en";

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div
          role="alert"
          className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white px-6 py-10 text-center shadow-xl"
        >
          <h1 className="mb-3 text-2xl font-black tracking-tight text-[#0B2341]">
            {isEnglish ? "Something went wrong" : "Algo deu errado"}
          </h1>
          <p className="mb-8 text-sm leading-relaxed text-slate-600">
            {isEnglish
              ? "This page hit an unexpected error. Reload to try again."
              : "Esta página encontrou um erro inesperado. Recarregue para tentar novamente."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-2xl bg-[#0B2341] px-8 py-4 text-sm font-black uppercase tracking-wider text-white hover:bg-[#00AEEF]"
          >
            {isEnglish ? "Reload" : "Recarregar"}
          </button>
        </div>
      </div>
    );
  }
}
