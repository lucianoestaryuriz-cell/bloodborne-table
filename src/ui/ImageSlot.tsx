import { useState } from 'react';

type Props = { src?: string; alt: string; shape?: 'retrato' | 'paisagem' };

/** Só exibe: não envia nem armazena imagens. */
export function ImageSlot({ src, alt, shape = 'retrato' }: Props) {
  const [failed, setFailed] = useState<string>();
  return (
    <div className={`imagem imagem-${shape}`}>
      {src && src !== failed
        ? <img src={src} alt={alt} onError={() => setFailed(src)} />
        : <div role="img" aria-label={`${alt} (sem imagem)`}><span aria-hidden="true">◈</span>Sem imagem</div>}
    </div>
  );
}
