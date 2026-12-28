# Fichas Bloodborne: novo visual

## Estrutura encontrada no original
HTML único com fontes e imagens embutidas, 6 modelos (Caçador, Criatura e NPC, cada um em mestre e jogador), abas, CSS com escopo `.bloodborne` e um script curto de prévia.

## Alterações
- Paleta preta com vermelho, ouro envelhecido e azul acinzentado, textura de grão, molduras duplas e fonte EB Garamond.
- A aba Identidade do Caçador virou a tela principal: identidade, status e perícias, com Personalidade, Sobrenatural e Equipamentos embaixo.
- Retrato, nome, classe, linhagem, origem e idade foram movidos para a coluna esquerda. A biografia continua abaixo do painel.
- Os demais valores do painel são espelhos ligados ao campo original (sem `name` duplicado).
- **Campo novo:** `system.movimento` no Caçador (exemplo "6 m"), também na aba Recursos.
- Na prévia, o mestre clica no retrato para trocá-lo, e as edições sobrevivem à troca de ficha ou visão. Nada é gravado: recarregar apaga tudo.

## Preservado
Todos os campos, as oito abas, Caçador/Criatura/NPC, visão de mestre e jogador, cálculo dos modificadores (6 a 20) e os dados de exemplo.

## Integração no Foundry V14
Não recebi o código do sistema, então isto é um roteiro ainda não testado no Foundry.
1. Em `system.json`, inclua `bloodborne-sheets.css` em `styles`.
2. No JS, adicione `export default BBUI;` e importe-o no módulo da ficha.
3. Na ficha (ApplicationV2), mantenha as classes `bloodborne bb-sheet` e chame em `_onRender`: `BBUI.enhance(this.element.querySelector(".window-content"))`.
4. Os templates precisam ter os mesmos `name`, `data-tab` e classes `bb-*` da prévia, renderizados juntos (renderização parcial de uma só parte pode deixar o painel desatualizado).
5. Adicione `movimento` (StringField) ao modelo de dados do Caçador e não fixe o "6 m" no template final.
6. Persistência: os espelhos disparam `change` no campo real, para uso com `submitOnChange: true`.
7. Permissões: torne a ficha editável só para o GM e dê aos jogadores permissão de Observador. `disabled` sozinho não é segurança. Dados secretos não devem ser enviados ao HTML do jogador.
8. Retrato: use a ação `editImage` do DocumentSheetV2 no `img`.

## Pendências
- Os ícones são losangos provisórios; faltam ícones próprios.
- A arte lateral de cidade e lua da referência não foi reproduzida.
- A EB Garamond vem do Google Fonts; para uso offline, inclua o arquivo no sistema.
- No painel, os textos longos aparecem em uma linha; edite com conforto nas abas.
- A experiência não mostra máximo ("/1000"), porque essa regra não existe na ficha.
- Sobrenatural continua como texto, não como os números da referência.
- Conferi por teste automático a troca de fichas, a edição de Força e a ausência de erros. Não fiz conferência visual nem teste no Foundry.
