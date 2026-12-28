import { useEffect, useRef, useState } from 'react';
import { ImageSlot } from '../../ui/ImageSlot';
import { Panel } from '../../ui/Panel';
import { SheetWindow } from '../../ui/SheetWindow';
import { Tabs } from '../../ui/Tabs';
import { NumberField, SelectField, TextAreaField, TextField } from '../../ui/fields';
import { AttributeMeter, ResourceMeter } from '../../ui/meters';

export function Demo() {
  const [open, setOpen] = useState(true);
  const [strength, setStrength] = useState('14');
  const [life, setLife] = useState('18');
  const reopen = useRef<HTMLButtonElement>(null);

  const sheet = useRef<HTMLDivElement>(null);
  const wasClosed = useRef(false);

  useEffect(() => {
    if (!open) {
      wasClosed.current = true;
      reopen.current?.focus();
    } else if (wasClosed.current) {
      sheet.current?.querySelector<HTMLElement>('.janela-corpo')?.focus();
    }
  }, [open]);

  // A ficha fica escondida, e não desmontada, para não perder o que foi digitado.
  return (
    <>
    {!open && <button ref={reopen} type="button" className="botao" onClick={() => setOpen(true)}>Abrir ficha</button>}
    <div ref={sheet} hidden={!open}>
    <SheetWindow title="Ficha de demonstração" onClose={() => setOpen(false)}>
      <Tabs label="Seções da ficha" tabs={[
        { id: 'identidade', label: 'Identidade', content: (
          <div className="grade">
            <ImageSlot alt="Retrato de exemplo" />
            <Panel title="Dados" level={3}>
              <TextField label="Nome" defaultValue="Personagem fictício" />
              <SelectField label="Tipo" defaultValue="npc">
                <option value="cacador">Caçador</option>
                <option value="npc">NPC</option>
                <option value="criatura">Criatura</option>
              </SelectField>
              <TextAreaField label="Biografia" hint="Texto simples, com parágrafos." />
            </Panel>
          </div>
        ) },
        { id: 'atributos', label: 'Atributos', content: (
          <Panel title="Atributos e recursos" level={3} variant="simples">
            <NumberField label="Força" min={6} max={20} value={strength} onChange={(e) => setStrength(e.target.value)}
              error={Number(strength) >= 6 && Number(strength) <= 20 && Number.isInteger(Number(strength)) ? undefined : 'Use um inteiro de 6 a 20.'} />
            <AttributeMeter label="Força" value={Number(strength)} />
            <NumberField label="Vida atual" value={life} onChange={(e) => setLife(e.target.value)} />
            <ResourceMeter label="Pontos de Vida" current={Number(life)} max={24} />
          </Panel>
        ) },
        { id: 'imagens', label: 'Imagens', content: <ImageSlot alt="Paisagem de exemplo" shape="paisagem" /> },
      ]} />
    </SheetWindow>
    </div>
    </>
  );
}
