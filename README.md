# Bloodborne Table

Etapa atual: **1, Bloco 3** (revisão e fechamento da base).

- `local/`: material privado (originais, imagens, capturas, referências). Não entra no Git: faça cópia separada.
- `legacy/`: V2 sem o banner. Abra o HTML no navegador.
- `docs/`: decisões, inventário e integridade.
- `public/`: apenas recursos liberados.

Depois de clonar o repositório, ative a proteção: `git config core.hooksPath .githooks`.
A proteção não reconhece imagens privadas em SVG ou convertidas em outro formato de texto. Revise `git status` antes de cada commit.

## Instalar e executar (Windows, Node 22.22.2+, 24.15+ ou 26+)

```
npm ci
npm run dev
```

Validação: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

Demonstração dos componentes (só com `npm run dev`): acrescente `#/dev/componentes` ao endereço.

Componentes em `src/ui/`: SheetWindow, Panel, Tabs, campos, medidores, ImageSlot e ErrorBoundary.
