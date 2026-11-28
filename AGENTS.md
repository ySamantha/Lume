# Lume — Diretrizes Arquiteturais e Regras do Projeto (AGENTS.md)

Este é o aplicativo mobile **Lume**, um gerenciador de foco e combate à procrastinação acadêmica baseado em gamificação (*Boss Fight* / RPG por turnos), desenvolvido em **React Native com Expo** seguindo rigorosamente o padrão arquitetural do projeto de referência `my-list`.

## Expo mudou — não confie apenas em dados de treinamento antigos

O Expo lança mudanças a cada versão do SDK. Antes de tocar em qualquer API do Expo, EAS ou React Native:

1. Verifique a versão principal (`major`) do pacote `expo` no `package.json` (atualmente SDK 58).
2. Consulte a documentação correspondente em `https://docs.expo.dev/versions/v58.0.0/` ou `https://docs.expo.dev/llms.txt`.

## Padrão Arquitetural e Linguagem (`my-list`)

- **100% React Native com Expo:** Proibido usar HTML, CSS web, Tailwind ou TypeScript (`.ts` / `.tsx`).
- **Linguagem:** JavaScript moderno (ES6+), usando **`.js`** na raiz (`index.js`, `App.js`) e em arquivos de configuração/tema (`src/theme/colors.js`), e **`.jsx`** para todos os componentes e telas dentro de `src/components/` e `src/screens/`.
- **Estilização:** Exclusivamente `StyleSheet.create` nativo do React Native (proibido usar bibliotecas externas de CSS-in-JS).
- **Dependências enxutas:** Utilizar apenas componentes nativos do React Native (`View`, `Text`, `TextInput`, `TouchableOpacity`, `FlatList`, `Modal`, `Animated`, `SafeAreaView`, `StatusBar`, `Vibration`), `@react-native-async-storage/async-storage` para persistência offline e `expo-notifications` para alertas locais do Pomodoro.
- **Navegação simples:** Gerenciar a navegação entre telas e modais diretamente via estado React (`useState`) no `App.js` (abas inferiores feitas com `View` + `TouchableOpacity` entre *Missões* e *Perfil*, além da tela/modal imersivo de *Batalha*), sem Expo Router ou React Navigation, garantindo estabilidade total no Expo Go.

## Estrutura de Pastas Obrigatória

```text
Lume/
├── App.js                        # Ponto de entrada, estado global (missões, XP, nível) e navegação entre abas
├── index.js                      # Registro padrão do Expo
├── AGENTS.md                     # Regras arquiteturais permanentes do projeto
├── BACKLOG.md                    # Issues técnicas organizadas em ordem de execução
└── src/
    ├── assets/                   # Ícones/imagens locais
    ├── theme/
    │   └── colors.js             # Paleta de cores centralizada (Light Papel & Terracota)
    ├── components/
    │   ├── Button.jsx            # Botão reutilizável (primário, secundário, perigo)
    │   ├── Input.jsx             # Campo de texto estilizado reutilizável
    │   ├── BossItem.jsx          # Card do chefão para a FlatList (com barra de HP e gosmas acordadas/dormindo)
    │   ├── HealthBar.jsx         # Barra de progresso animada (HP do monstro, XP do aluno e carga do golpe)
    │   ├── CreateBossModal.jsx   # Modal para cadastrar nova missão/chefão
    │   └── HeroAvatar.jsx        # Avatar humano personalizável em line art nativo
    └── screens/
        ├── MissionsScreen.jsx    # Tela principal: resumo de nível/XP + FlatList de chefões ativos
        ├── BattleScreen.jsx      # Arena de foco: cronômetro regressivo, HP do monstro e animação de dano
        └── ProfileScreen.jsx     # Estatísticas do estudante: nível, horas focadas, conquistas e histórico
```

## Diretrizes de Design e Paleta de Cores (Estética Editorial Clean — Light Papel & Terracota)

- **Visual:** Minimalista, leve e inspirado em cadernos de anotações modernos (estilo Notion/editorial), com espaçamento generoso, bordas finas e tipografia limpa.
- **StatusBar:** Configurar com `barStyle="dark-content"` (ou `style="dark"`).
- **Ilustrações dos Chefões:** Ilustrações geométricas minimalistas em traços finos (*line art* em `#1C1D1F` sobre fundo `#FFFFFF` / `#F7F6F2`) construídas exclusivamente com componentes nativos (`View` estilizadas).

### Paleta Obrigatória (`src/theme/colors.js`)

| Token | Hex | Uso |
| :--- | :--- | :--- |
| `background` | `#F7F6F2` | Off-white papel suave (fundo principal) |
| `surface` | `#FFFFFF` | Branco puro para cards e modais |
| `border` | `#E4E2DC` | Bordas finas e divisórias sutis |
| `textPrimary` | `#1C1D1F` | Carvão profundo (textos principais e line art) |
| `textSecondary` | `#686B70` | Cinza ardósia (subtítulos, rótulos e placeholders) |
| `primary` | `#C86D3B` | Terracota / cobre (destaque Lume, botões principais, XP e dano flutuante) |
| `danger` | `#C44545` | Carmim discreto (barra de HP do chefão e botão abandonar) |
| `success` | `#3B8259` | Verde floresta suave (conquistas e chefão derrotado) |

## Comandos

```bash
npx expo install <package>  # SEMPRE usar para instalar pacotes compatíveis com o SDK do Expo
npx expo start              # Iniciar servidor de desenvolvimento
npx expo-doctor             # Diagnosticar dependências e configurações do projeto
npx expo install --fix      # Corrigir versões incompatíveis de pacotes
```

## Regras Gerais

- Caso os diretórios `ios/` e `android/` não existam, nunca os crie ou edite manualmente — utilize Continuous Native Generation via `app.json`.
- O Expo Go inclui apenas seus módulos nativos empacotados; não adicione bibliotecas com código nativo customizado incompatíveis com o Expo Go.
