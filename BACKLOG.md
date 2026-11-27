# Backlog Técnico — Lume (AT2-N2)

Planejamento completo do aplicativo **Lume** (gerenciador de foco e combate à procrastinação acadêmica por turnos), seguindo a arquitetura modular enxuta do padrão `my-list` (JavaScript ES6+ com `.js`/`.jsx`, `StyleSheet` nativo, navegação via `useState` e persistência offline via `AsyncStorage`).

---

## Ordem de Execução

1. [Issue #1 — Configuração do Projeto, Regras Arquiteturais e AsyncStorage](#issue-1--configuração-do-projeto-regras-arquiteturais-e-asyncstorage)
2. [Issue #2 — Sistema de Design e Paleta Light Papel & Terracota](#issue-2--sistema-de-design-e-paleta-light-papel--terracota)
3. [Issue #3 — Componentes Base Reutilizáveis (Button, Input e HealthBar)](#issue-3--componentes-base-reutilizáveis-button-input-e-healthbar)
4. [Issue #4 — Card do Chefão e Ilustrações Geométricas em Line Art](#issue-4--card-do-chefão-e-ilustrações-geométricas-em-line-art)
5. [Issue #5 — Estado Global, Persistência Offline e Navegação no App.js](#issue-5--estado-global-persistência-offline-e-navegação-no-appjs)
6. [Issue #6 — Tela de Missões e Modal de Nova Missão](#issue-6--tela-de-missões-e-modal-de-nova-missão)
7. [Issue #7 — Arena de Batalha, Cronômetro, Modo Demo e Animações de Dano/Vitória](#issue-7--arena-de-batalha-cronômetro-modo-demo-e-animações-de-danovitória)
8. [Issue #8 — Tela de Perfil, Níveis, Títulos e Conquistas](#issue-8--tela-de-perfil-níveis-títulos-e-conquistas)
9. [Issue #9 — Validação Ponta a Ponta e Roteiro de Demonstração (30s)](#issue-9--validação-ponta-a-ponta-e-roteiro-de-demonstração-30s)

---

## Issue #1 — Configuração do Projeto, Regras Arquiteturais e AsyncStorage

**Labels:** `setup`, `docs`

### Descrição
Adequar a base do repositório **Lume** às convenções do projeto de referência `my-list`, atualizando o `AGENTS.md` com as restrições arquiteturais (sem TypeScript, sem Expo Router, apenas `StyleSheet` nativo e navegação por estado), instalando `@react-native-async-storage/async-storage` via `npx expo install` e criando a estrutura de pastas em `src/`.

### Checklist de Arquivos
- [x] `AGENTS.md` (atualizar regras arquiteturais e paleta de cores oficial)
- [x] `package.json` (dependência `@react-native-async-storage/async-storage` instalada via `npx expo install`)
- [x] `src/assets/` (diretório criado)
- [x] `src/theme/` (diretório criado)
- [x] `src/components/` (diretório criado)
- [x] `src/screens/` (diretório criado)

### Critérios de Aceite
- `AGENTS.md` documenta explicitamente o uso exclusivo de `.js`/`.jsx`, `StyleSheet`, navegação via `useState` em `App.js` e a paleta Light Papel & Terracota.
- `@react-native-async-storage/async-storage` instalado em versão compatível com o Expo SDK 58 (`npx expo install @react-native-async-storage/async-storage`).
- `npx expo-doctor` sem erros críticos de dependências.

---

## Issue #2 — Sistema de Design e Paleta Light Papel & Terracota

**Labels:** `theme`, `ui`

### Descrição
Centralizar todos os tokens de cores da estética editorial clean (Light Papel & Terracota) para garantir consistência visual entre telas, cards, barras de progresso e modais.

### Checklist de Arquivos
- [x] `src/theme/colors.js`

### Critérios de Aceite
- Exporta objeto `colors` com exatamente os tokens definidos:
  - `background: '#F7F6F2'`
  - `surface: '#FFFFFF'`
  - `border: '#E4E2DC'`
  - `textPrimary: '#1C1D1F'`
  - `textSecondary: '#686B70'`
  - `primary: '#C86D3B'`
  - `danger: '#C44545'`
  - `success: '#3B8259'`
- Nenhum componente ou tela precisa duplicar códigos hexadecimais manualmente.

---

## Issue #3 — Componentes Base Reutilizáveis (Button, Input e HealthBar)

**Labels:** `components`, `ui`

### Descrição
Implementar os componentes fundamentais de interface seguindo a estética editorial minimalista: botões com variantes semânticas, campo de texto padronizado e barra de progresso animada para HP dos chefões e XP do estudante.

### Checklist de Arquivos
- [x] `src/components/Button.jsx`
- [x] `src/components/Input.jsx`
- [x] `src/components/HealthBar.jsx`

### Critérios de Aceite
- `Button.jsx` suporta variantes `primary` (`#C86D3B`), `secondary` (fundo `#FFFFFF` com borda `#E4E2DC`), `danger` (`#C44545`) e estado `disabled`, além de texto/título configurável.
- `Input.jsx` renderiza `TextInput` com fundo `#FFFFFF`, borda fina `#E4E2DC`, texto `#1C1D1F`, placeholder `#686B70` e repassa `...rest` por último (padrão `my-list`).
- `HealthBar.jsx` anima a largura da barra usando `Animated.Value` / `Animated.timing` de forma suave (`useNativeDriver: false` para largura percentual), aceitando cor customizável (`danger` para HP, `primary` para XP), valor atual e valor máximo.

---

## Issue #4 — Card do Chefão e Ilustrações Geométricas em Line Art

**Labels:** `components`, `ui`

### Descrição
Construir o card de missão/chefão para a `FlatList` da tela principal, incluindo ilustrações geométricas minimalistas em traços finos (`#1C1D1F`) feitas exclusivamente com componentes nativos (`View` estilizadas) para representar cada dificuldade (Goblin, Golem e Dragão).

### Checklist de Arquivos
- [x] `src/components/BossItem.jsx`

### Critérios de Aceite
- Exibe emblema geométrico em line art distinto para cada tipo de chefão (`Goblin`, `Golem`, `Dragão`) usando apenas `View` e bordas finas em `#1C1D1F`.
- Mostra nome da missão, disciplina, título do chefão, `HealthBar` de HP e texto `HP Atual / HP Total`.
- Apresenta visual diferenciado (ex.: selo em `#3B8259` / opacidade sutil) quando o chefão já estiver derrotado.
- Dispara callback `onPress` ao tocar no card para abrir a Arena de Batalha.

---

## Issue #5 — Estado Global, Persistência Offline e Navegação no App.js

**Labels:** `core`, `storage`

### Descrição
Estruturar o ponto de entrada `App.js` com gerenciamento de estado global (lista de chefões, XP, nível, minutos focados, chefões abatidos e conquistas), persistência automática via `AsyncStorage`, carga inicial povoada com 2 chefões de exemplo e navegação simples via `useState` (abas inferiores *Missões* e *Perfil* + abertura da *BattleScreen*).

### Checklist de Arquivos
- [x] `App.js`

### Critérios de Aceite
- `StatusBar` configurada com `barStyle="dark-content"` sobre fundo `#F7F6F2` e `SafeAreaView`.
- Na primeira execução (sem dados salvos no `AsyncStorage`), inicializa com 2 chefões pré-cadastrados:
  - `"TCC: Capítulo 1"` (`500 / 1500 HP`, Médio — Golem)
  - `"Lista de Cálculo"` (`500 / 500 HP`, Fácil — Goblin)
- Toda alteração em missões, XP, nível ou minutos focados é persistida no `AsyncStorage` e restaurada ao reabrir o app.
- Barra de navegação inferior feita com `View` + `TouchableOpacity` alterna entre `MissionsScreen` e `ProfileScreen` sem dependências externas.
- Ao selecionar um chefão ativo, abre `BattleScreen` em modo imersivo.

---

## Issue #6 — Tela de Missões e Modal de Nova Missão

**Labels:** `screens`, `feature`

### Descrição
Implementar a tela principal de missões com o resumo do estudante no topo e a listagem de chefões em `FlatList`, além do modal para criação de novas missões acadêmicas com seleção de dificuldade.

### Checklist de Arquivos
- [x] `src/screens/MissionsScreen.jsx`
- [x] `src/components/CreateBossModal.jsx`

### Critérios de Aceite
- Topo de `MissionsScreen.jsx` exibe card branco (`#FFFFFF`) com borda fina (`#E4E2DC`), mostrando Nível atual, barra de XP em terracota (`#C86D3B`) (`xpAtual / 500 XP`) e total de minutos focados.
- `FlatList` renderiza apenas os chefões **ativos** (`!defeated`) usando `BossItem.jsx` com espaçamento consistente e estado vazio amigável caso todos tenham sido derrotados.
- Chefões derrotados são movidos automaticamente para o registro histórico na `ProfileScreen.jsx`, mantendo a tela de Missões limpa e focada.
- Botão `+ Nova Missão` abre `CreateBossModal.jsx`.
- `CreateBossModal.jsx` possui campos (`Input.jsx`) para **Nome da tarefa/entrega** e **Disciplina**, além de seletor de dificuldade:
  - **Fácil (Goblin):** `500 HP`
  - **Médio (Golem):** `1.500 HP`
  - **Difícil (Dragão):** `3.000 HP`
- Validação básica impede criar missão sem nome, fecha o modal e adiciona o novo chefão à lista persistida.

---

## Issue #7 — Arena de Batalha, Cronômetro, Modo Demo e Animações de Dano/Vitória

**Labels:** `screens`, `animation`, `core-loop`

### Descrição
Implementar a tela/modal imersivo de batalha onde o estudante executa blocos de foco contra o chefão selecionado, com cronômetro regressivo, modo demonstração de 5 segundos, feedback animado de dano ao concluir o bloco e modal de vitória ao zerar o HP.

### Checklist de Arquivos
- [x] `src/screens/BattleScreen.jsx`

### Critérios de Aceite
- Exibe nome da missão, título do chefão, emblema geométrico em line art e `HealthBar` com `HP Atual / HP Total`.
- Cronômetro regressivo central inicia em `25:00` com botões **Iniciar**, **Pausar** e **Abandonar** (limpa intervalo corretamente ao desmontar/pausar/abandonar).
- Botão discreto **Modo Demo (5s)** no canto ajusta o cronômetro para `00:05` para gravação/teste rápido.
- Quando o cronômetro chega a `00:00`:
  - Executa animação nativa com `Animated`: tremor horizontal (`translateX`) no card do chefão + texto flutuante `-250 HP` em `#C86D3B` subindo e desaparecendo (`opacity` + `translateY`).
  - Subtrai `250 HP` do chefão e adiciona `+25` minutos ao histórico do estudante.
- Se `HP <= 0`:
  - Marca o chefão como derrotado (movendo-o da lista ativa de Missões para o histórico no Perfil).
  - Concede `+300 XP` (subindo de nível a cada `500 XP` acumulados).
  - Exibe **Modal de Vitória** em `#FFFFFF` com resumo da conquista e botão para retornar às missões.

---

## Issue #8 — Tela de Perfil, Níveis, Conquistas e Histórico de Chefões

**Labels:** `screens`, `gamification`

### Descrição
Implementar a tela de perfil com a progressão do estudante, estatísticas consolidadas de estudo, lista de conquistas e a aba/seção de **Histórico (Registro de Chefões Abatidos)** para manter os chefões derrotados organizados fora da tela principal de Missões.

### Checklist de Arquivos
- [x] `src/screens/ProfileScreen.jsx`

### Critérios de Aceite
- Exibe o nível atual e o título correspondente do estudante (ex.: *Aprendiz da Chama*, *Guardião do Foco*, *Mestre da Jornada*).
- Mostra métricas consolidadas: **Chefões derrotados**, **Tempo total em foco** (formatado em minutos/horas) e **XP atual**.
- Possui alternância limpa (ex.: *Conquistas* | *Histórico*) mantendo a estrutura de arquivos enxuta:
  - **Conquistas:** indicação visual clara de desbloqueadas (`#3B8259`) vs. bloqueadas (ex.: *Primeiro Bloco de Foco*, *Primeiro Chefão Abatido*, *100 Minutos Focados*, *Caçador de Dragões*).
  - **Histórico:** lista de registro dos chefões derrotados (nome da missão, disciplina, tipo/dificuldade e recompensa obtida), com estado vazio amigável enquanto nenhum chefão tiver sido abatido.

---

## Issue #9 — Validação Ponta a Ponta e Roteiro de Demonstração (30s)

**Labels:** `qa`, `demo`

### Descrição
Validar todas as telas, fluxos de estado, animações e persistência no Expo Go, garantindo que o aplicativo rode sem erros com `npx expo start` e permita demonstrar o ciclo completo em até 30 segundos.

### Checklist de Arquivos
- [x] `App.js` (verificação final)
- [x] `src/` (revisão de imports, extensões `.js`/`.jsx` e estilos)

### Critérios de Aceite
- Nenhum arquivo TypeScript (`.ts`/`.tsx`) ou biblioteca externa de estilização/navegação presente no projeto.
- Fluxo de 30s validado: abrir app povoado -> entrar em *"Lista de Cálculo"* (`500/500 HP`) -> acionar **Modo Demo (5s)** -> aguardar `00:00` e verificar tremor + `-250 HP` -> repetir para derrotar (`0/500 HP`) -> conferir Modal de Vitória (`+300 XP`) -> navegar até **Perfil** e confirmar estatísticas atualizadas.
- App inicia normalmente com `npx expo start`.
