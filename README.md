# Bloodborne Table

Etapa atual: **0, preservação e referência**.

- `local/`: material privado (originais, imagens, capturas, referências). Não entra no Git: faça cópia separada.
- `legacy/`: V2 sem o banner. Abra o HTML no navegador.
- `docs/`: decisões, inventário e integridade.
- `public/`: apenas recursos liberados.

Depois de clonar o repositório, ative a proteção: `git config core.hooksPath .githooks`.
A proteção não reconhece imagens privadas em SVG ou convertidas em outro formato de texto. Revise `git status` antes de cada commit.
