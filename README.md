<p align="center">
  <img src="src/assets/logoSemTitulo.png" alt="Logo Lume - Foco que vira conquista" width="280" />
</p>

<h1 align="center">Lume</h1>

<p align="center">
  <strong>Foco que vira conquista.</strong><br />
  Aplicativo mobile de foco e combate à procrastinação acadêmica baseado em gamificação (<em>Boss Fight</em> / RPG por turnos), desenvolvido em <strong>React Native com Expo</strong>.
</p>

---

## Sobre o Projeto

O **Lume** ajuda estudantes a quebrar entregas acadêmicas (provas, listas e relatórios) em blocos de foco de 25 minutos com recompensa imediata. Cada tarefa cadastrada vira uma **gosma chefão** com barra de vida (HP): a cada bloco concluído na Arena de Foco, o estudante desfere um golpe de **`-250 HP`** até derrotar o chefão, ganhar **XP**, subir de nível e desbloquear conquistas.

O aplicativo foi projetado com estética simples e conta também com **Modo Escuro Acessível (WCAG 2.1 AA/AAA)**, navegação direta via estado React (`useState`) e persistência 100% offline com `AsyncStorage`.

---

## Funcionalidades

### Missões e Chefões Acadêmicos
- Cadastro de entregas com **nome da tarefa**, **disciplina** e **nível de dificuldade**;

- Ilustrações das gosmas com **animação gelatinosa nativa em 60 FPS** (`Animated.loop`).

### Arena de Batalha
- **Cronômetro regressivo de `25:00`**.
- **Feedback de Impacto (`Animated`):** ao zerar o cronômetro, o card do chefão treme horizontalmente enquanto o dano **`-250 HP`** flutua e **`+25 min`** são registrados.
- **Punição de Fuga:** pausar o cronômetro é livre, mas abandonar a arena após ter iniciado um bloco abre confirmação de fuga e permite à gosma recuperar **`+250 HP`** (respeitando o limite do HP máximo).
- **Modal de Vitória:** ao zerar o HP (`HP <= 0`), concede o XP da gosma, exibe o resumo da conquista e move o chefão para o **Histórico de Abates**.

### Perfil, Caracterização do Herói, Níveis e Histórico
- **Caracterização do Herói:** personalização de nome, estilo e cor de cabelo, expressão facial, acessório (*Óculos*, *Coroa*, *Bandana*) e cor da capa — desenhado 100% com componentes nativos no mesmo traço *line art* das gosmas.
- **Progressão Crescente por Nível:** meta de **`Nível × 200 XP`** (`200 → 400 → 600 → 800 XP...`), evoluindo o título do estudante (*Aprendiz da Chama*, *Guardião do Foco*, *Domador de Gosmas* e *Mestre da Jornada*).
- **Histórico & Conquistas:** registro de todos os chefões abatidos (com data/hora e XP ganho), métricas consolidadas e 4 conquistas desbloqueáveis (*Primeiro Golpe*, *Caçador de Gosmas*, *Foco Inabalável* e *Regicida Acadêmico*).

---

## Tecnologias Utilizadas

- **React Native** (`0.88.1`) & **React** (`19.3.0`)
- **Expo** (`~58.0.26`) - **Expo Go**
- **JavaScript (ES6+)**
- **StyleSheet** & **Animated** nativos do React Native
- **@react-native-async-storage/async-storage** para persistência offline

---

## Estrutura de Pastas

```text
Lume/
├── App.js                        # Estado global, persistência AsyncStorage, tema e navegação
├── index.js                      # Registro padrão do Expo
├── app.json                      # Configurações do Expo, ícone e splash screen
├── AGENTS.md                     # Diretrizes arquiteturais do projeto
├── BACKLOG.md                    # Planejamento técnico das issues
└── src/
    ├── assets/                   # Logo e ilustrações das gosmas
    │   ├── logoLume.png
    │   ├── logoIcon.png
    │   ├── gosminha.jpg
    │   ├── gosmaBrava.jpg
    │   └── gosmaRei.jpg
    ├── theme/
    │   └── colors.js             # Paletas Light/Dark acessíveis e ThemeContext
    ├── components/
    │   ├── Button.jsx            # Botão reutilizável (primary, secondary, danger, ghost)
    │   ├── Input.jsx             # Campo de texto estilizado reutilizável
    │   ├── HealthBar.jsx         # Barra de progresso animada (HP, XP e carga do golpe)
    │   ├── BossItem.jsx          # Card do chefão, emblema animado e regras de XP/nível
    │   ├── CreateBossModal.jsx   # Modal de cadastro de novas missões/chefões
    │   └── HeroAvatar.jsx        # Avatar humano personalizável em line art nativo
    └── screens/
        ├── MissionsScreen.jsx    # Tela inicial: resumo do herói/XP + chefões ativos
        ├── BattleScreen.jsx      # Arena de foco: cronômetro, Modo Demo, dano e vitória
        └── ProfileScreen.jsx     # Perfil: caracterização, métricas, histórico e conquistas
```

---

## Como Executar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado
- Aplicativo **Expo Go** instalado no celular (Android ou iOS)

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/ySamantha/Lume.git
cd Lume

# 2. Instale as dependências
npm install

# 3. Inicie o servidor do Expo
npx expo start
```

Escaneie o QR Code exibido no terminal usando o aplicativo **Expo Go** (Android) ou a **Câmera** (iOS).

> **Dica de conexão:** Caso o computador e o celular estejam em redes diferentes ou usando Hotspot/Firewall, execute `npx expo start --tunnel`.

---
