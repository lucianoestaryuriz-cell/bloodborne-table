# Inventário das fichas (gerado a partir da V2)

Além dos campos abaixo, todas têm Nome e Retrato. Textos ricos não têm `name`: aparecem só pelo título.

## Caçador

### identidade
Seções: Status do caçador, Atributos, Perícias, Personalidade, Sobrenatural, Equipamentos, Biografia

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `name` | Nome | text |  | não vê |
| `system.identidade.classe` | Classe | text |  | consulta |
| `system.identidade.linhagem` | Linhagem | text |  | consulta |
| `system.identidade.origem` | Origem | text |  | consulta |
| `system.identidade.idade` | Idade | text |  | consulta |

### atributos

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.atributos.forca.valor` | Força | number | 6–20 | consulta |
| `system.atributos.destreza.valor` | Destreza | number | 6–20 | consulta |
| `system.atributos.vitalidade.valor` | Vitalidade | number | 6–20 | consulta |
| `system.atributos.tenacidade.valor` | Tenacidade | number | 6–20 | consulta |
| `system.atributos.conhecimento.valor` | Conhecimento | number | 6–20 | consulta |
| `system.atributos.instinto.valor` | Instinto | number | 6–20 | consulta |

### pericias

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.pericias.atletismo.treinamento` | Atletismo: Grau de treino | number | 0 | consulta |
| `system.pericias.atletismo.bonus` | Atletismo: Bônus | number |  | consulta |
| `system.pericias.atletismo.observacoes` | Atletismo: Observações | text |  | consulta |
| `system.pericias.luta.treinamento` | Luta: Grau de treino | number | 0 | consulta |
| `system.pericias.luta.bonus` | Luta: Bônus | number |  | consulta |
| `system.pericias.luta.observacoes` | Luta: Observações | text |  | consulta |
| `system.pericias.acrobacia.treinamento` | Acrobacia: Grau de treino | number | 0 | consulta |
| `system.pericias.acrobacia.bonus` | Acrobacia: Bônus | number |  | consulta |
| `system.pericias.acrobacia.observacoes` | Acrobacia: Observações | text |  | consulta |
| `system.pericias.furtividade.treinamento` | Furtividade: Grau de treino | number | 0 | consulta |
| `system.pericias.furtividade.bonus` | Furtividade: Bônus | number |  | consulta |
| `system.pericias.furtividade.observacoes` | Furtividade: Observações | text |  | consulta |
| `system.pericias.pontaria.treinamento` | Pontaria: Grau de treino | number | 0 | consulta |
| `system.pericias.pontaria.bonus` | Pontaria: Bônus | number |  | consulta |
| `system.pericias.pontaria.observacoes` | Pontaria: Observações | text |  | consulta |
| `system.pericias.arrombamento.treinamento` | Arrombamento: Grau de treino | number | 0 | consulta |
| `system.pericias.arrombamento.bonus` | Arrombamento: Bônus | number |  | consulta |
| `system.pericias.arrombamento.observacoes` | Arrombamento: Observações | text |  | consulta |
| `system.pericias.resistencia.treinamento` | Resistência: Grau de treino | number | 0 | consulta |
| `system.pericias.resistencia.bonus` | Resistência: Bônus | number |  | consulta |
| `system.pericias.resistencia.observacoes` | Resistência: Observações | text |  | consulta |
| `system.pericias.medicina.treinamento` | Medicina: Grau de treino | number | 0 | consulta |
| `system.pericias.medicina.bonus` | Medicina: Bônus | number |  | consulta |
| `system.pericias.medicina.observacoes` | Medicina: Observações | text |  | consulta |
| `system.pericias.investigacao.treinamento` | Investigação: Grau de treino | number | 0 | consulta |
| `system.pericias.investigacao.bonus` | Investigação: Bônus | number |  | consulta |
| `system.pericias.investigacao.observacoes` | Investigação: Observações | text |  | consulta |
| `system.pericias.ocultismo.treinamento` | Ocultismo: Grau de treino | number | 0 | consulta |
| `system.pericias.ocultismo.bonus` | Ocultismo: Bônus | number |  | consulta |
| `system.pericias.ocultismo.observacoes` | Ocultismo: Observações | text |  | consulta |
| `system.pericias.religiao.treinamento` | Religião: Grau de treino | number | 0 | consulta |
| `system.pericias.religiao.bonus` | Religião: Bônus | number |  | consulta |
| `system.pericias.religiao.observacoes` | Religião: Observações | text |  | consulta |
| `system.pericias.intimidacao.treinamento` | Intimidação: Grau de treino | number | 0 | consulta |
| `system.pericias.intimidacao.bonus` | Intimidação: Bônus | number |  | consulta |
| `system.pericias.intimidacao.observacoes` | Intimidação: Observações | text |  | consulta |
| `system.pericias.vontade.treinamento` | Vontade: Grau de treino | number | 0 | consulta |
| `system.pericias.vontade.bonus` | Vontade: Bônus | number |  | consulta |
| `system.pericias.vontade.observacoes` | Vontade: Observações | text |  | consulta |
| `system.pericias.percepcao.treinamento` | Percepção: Grau de treino | number | 0 | consulta |
| `system.pericias.percepcao.bonus` | Percepção: Bônus | number |  | consulta |
| `system.pericias.percepcao.observacoes` | Percepção: Observações | text |  | consulta |
| `system.pericias.sobrevivencia.treinamento` | Sobrevivência: Grau de treino | number | 0 | consulta |
| `system.pericias.sobrevivencia.bonus` | Sobrevivência: Bônus | number |  | consulta |
| `system.pericias.sobrevivencia.observacoes` | Sobrevivência: Observações | text |  | consulta |
| `system.pericias.intuicao.treinamento` | Intuição: Grau de treino | number | 0 | consulta |
| `system.pericias.intuicao.bonus` | Intuição: Bônus | number |  | consulta |
| `system.pericias.intuicao.observacoes` | Intuição: Observações | text |  | consulta |

### recursos
Seções: Pontos de Vida, Pontos de Energia

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.pv.value` | Atual | number | 0 | consulta |
| `system.pv.max` | Máximo | number | 0 | consulta |
| `system.pe.value` | Atual | number | 0 | consulta |
| `system.pe.max` | Máximo | number | 0 | consulta |
| `system.defesa` | Defesa | number | 0 | consulta |
| `system.ecos` | Ecos de Sangue | number | 0 | consulta |
| `system.movimento` | Movimento | text |  | consulta |

### equipamentos
Seções: Arma, Armadura, Consumível, Ferramenta, Diversos

### personalidade

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.personalidade.arquetipo` | Arquétipo | texto longo | – | consulta |
| `system.personalidade.virtude` | Virtude | texto longo | – | consulta |
| `system.personalidade.defeito` | Defeito | texto longo | – | consulta |
| `system.personalidade.motivacao` | Motivação | texto longo | – | consulta |
| `system.personalidade.medo` | Medo | texto longo | – | consulta |
| `system.personalidade.conviccao` | Convicção | texto longo | – | consulta |
| `system.personalidade.segredo` | Segredo | texto longo | – | não vê |

### sobrenatural

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.sobrenatural.percepcaoProibida` | Percepção Proibida | texto longo | – | consulta |
| `system.sobrenatural.perturbacao` | Perturbação | texto longo | – | consulta |
| `system.sobrenatural.contaminacao` | Contaminação Sanguínea | texto longo | – | consulta |

### progressao
Seções: Histórico de evolução

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.grau` | Grau | number | 0 | consulta |
| `system.experiencia` | Experiência | number | 0 | consulta |
| `system.historico.0.data` | Data ou sessão | text |  | consulta |
| `system.historico.0.grau` | Grau | text |  | consulta |
| `system.historico.0.experiencia` | Experiência | text |  | consulta |
| `system.historico.0.descricao` | Descrição | text |  | consulta |

## Criatura

### identidade
Seções: Descrição

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.categoria` | Categoria | text |  | consulta |

### caracteristicas
Seções: Pontos de Vida

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.pv.value` | Atual | number | 0 | consulta |
| `system.pv.max` | Máximo | number | 0 | consulta |
| `system.defesa` | Defesa | number | 0 | consulta |
| `system.movimento` | Movimento | text |  | consulta |
| `system.ecos` | Recompensa em Ecos de Sangue | number | 0 | consulta |
| `system.comportamento` | Comportamento | texto longo | – | consulta |

### habilidades
Seções: Ataques e habilidades

### resistencias

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.resistencias` | Resistências | texto longo | – | consulta |
| `system.vulnerabilidades` | Vulnerabilidades | texto longo | – | consulta |

### mestre (só mestre)
Seções: Observações privadas do mestre

## NPC

### identidade
Seções: Descrição, O que os jogadores sabem

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.localizacao` | Localização | text |  | consulta |

### historia
Seções: História

### personalidade
Seções: Personalidade

### relacoes

| Campo | Rótulo | Tipo | Faixa | Jogador |
|---|---|---|---|---|
| `system.relacoes.0.nome` | Nome | text |  | consulta |
| `system.relacoes.0.relacao` | Relação | text |  | consulta |
| `system.relacoes.0.notas` | Notas | text |  | consulta |

### segredos (só mestre)
Seções: Informações secretas, Observações privadas do mestre

## Capturas

34 imagens em `local/capturas/` (fora do Git): `ficha-visão-ordem-aba.png`, 1366 px de largura.
