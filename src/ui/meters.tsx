import { modifier } from '../domain/modifier';

export function AttributeMeter({ label, value }: { label: string; value: number }) {
  const valid = Number.isInteger(value) && value >= 6 && value <= 20;
  const mod = valid ? modifier(value) : null;
  return (
    <div className="atributo" role="group" aria-label={label}>
      <span>{label}</span>
      <strong>{mod === null ? '—' : mod > 0 ? `+${mod}` : mod}</strong>
      <small>{valid ? `Valor ${value}` : 'Valor fora de 6 a 20'}</small>
    </div>
  );
}

export function ResourceMeter({ label, current, max }: { label: string; current: number; max: number }) {
  const limit = Number.isFinite(max) && max > 0 ? max : 0;
  const now = Number.isFinite(current) ? Math.min(Math.max(current, 0), limit) : 0;
  const text = `${Number.isFinite(current) ? current : 0} de ${limit}`;
  return (
    <div className="recurso">
      <span>{label}: {text}</span>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={now} aria-valuetext={text}>
        <i style={{ width: `${limit ? (now / limit) * 100 : 0}%` }} />
      </div>
    </div>
  );
}
