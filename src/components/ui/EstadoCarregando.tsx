// Esqueleto de carregamento no formato dos cards.
// Mantém a altura aproximada para a tela não "pular" quando os dados chegam.

interface Props {
  nomeLocal?: string;
  blocos?: number;
}

export default function EstadoCarregando({ nomeLocal, blocos = 4 }: Props) {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <p className="text-sm text-slate-400">
        {nomeLocal ? `Buscando condições para ${nomeLocal}...` : 'Buscando dados...'}
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: blocos }, (_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-xl border border-marinho-700 bg-marinho-800"
          />
        ))}
      </div>
    </div>
  );
}