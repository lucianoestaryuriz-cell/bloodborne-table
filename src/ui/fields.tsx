import { useId, type ComponentProps, type ReactNode } from 'react';

type Base = { label: string; hint?: string; error?: string };
type Aria = { id: string; 'aria-invalid'?: true; 'aria-describedby'?: string };

function Field({ label, hint, error, children }: Base & { children: (aria: Aria) => ReactNode }) {
  const id = useId();
  const described = [hint && `${id}-ajuda`, error && `${id}-erro`].filter(Boolean).join(' ');
  return (
    <div className="campo">
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': described || undefined })}
      {hint && <small id={`${id}-ajuda`}>{hint}</small>}
      {error && <small id={`${id}-erro`} className="erro">{error}</small>}
    </div>
  );
}

export function TextField({ label, hint, error, ...props }: Base & ComponentProps<'input'>) {
  return <Field label={label} hint={hint} error={error}>{(a) => <input type="text" {...props} {...a} />}</Field>;
}

export function NumberField(props: Base & ComponentProps<'input'>) {
  return <TextField {...props} type="number" />;
}

export function SelectField({ label, hint, error, ...props }: Base & ComponentProps<'select'>) {
  return <Field label={label} hint={hint} error={error}>{(a) => <select {...props} {...a} />}</Field>;
}

export function TextAreaField({ label, hint, error, ...props }: Base & ComponentProps<'textarea'>) {
  return <Field label={label} hint={hint} error={error}>{(a) => <textarea rows={4} {...props} {...a} />}</Field>;
}
