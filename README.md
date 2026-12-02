# rotina.

> Aplicativo mobile de organização diária que reúne hábitos recorrentes e tarefas pontuais, com funcionamento offline e sincronização com o Firebase quando há conexão.

---

## ✦ Visão Geral do Produto

O **`rotina.`** ajuda o usuário a organizar atividades do dia em uma rotina simples. Hábitos recorrentes e tarefas pontuais ficam juntos na tela diária, onde podem ser concluídos, editados ou consultados.

### Propósito & Filosofia
- **Organização diária:** reunir hábitos e tarefas em uma visão direta do dia.
- **Uso simples:** permitir registrar e atualizar atividades com poucas ações.
- **Offline-first:** manter os dados disponíveis localmente e sincronizar com o Firebase quando a conexão estiver disponível.

---

## ⚡ Principais Funcionalidades

1. **Rotina diária**
   - Visualização conjunta de hábitos recorrentes e tarefas do dia.
   - Marcação de conclusão e acompanhamento do progresso diário.

2. **Hábitos e tarefas**
   - Hábitos com frequência diária ou em dias selecionados da semana.
   - Tarefas pontuais associadas a uma data.
   - Criação, edição, arquivamento e conclusão de atividades.

3. **Lembretes**
   - Notificações locais para lembrar o usuário de atividades.
   - Pergunta de acompanhamento no dia seguinte para hábitos não concluídos, quando habilitada.

4. **Conquistas**
   - Exibição de sequências, contagens e marcos relacionados à conclusão de hábitos.

5. **Conta e aparência**
   - Acesso com conta ou como convidado.
   - Preferência de aparência do aplicativo: sistema, claro ou escuro.

---

## 🛠 Stack Tecnológica

- **Core & Runtime:** [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/) (SDK 58)
- **Navegação & Roteamento:** [Expo Router](https://docs.expo.dev/router/introduction/) (rotas baseadas em arquivos)
- **Linguagem & Tipagem:** [TypeScript](https://www.typescriptlang.org/)
- **Dados locais:** [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) para persistência local e operações offline.
- **Backend:** [Firebase](https://firebase.google.com/) Authentication e Cloud Firestore para conta e sincronização remota.
- **Notificações:** [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/) para lembretes locais.
- **Qualidade de Código:** ESLint, TypeScript Compiler e testes automatizados.

---

## 🏗 Arquitetura do Sistema

A rotina de uma conta autenticada é lida e gravada primeiro no SQLite. Cada alteração local e sua operação pendente de sincronização são registradas juntas; a interface não precisa esperar a confirmação remota para concluir a gravação. O app tenta enviar a fila ao Firestore após alterações, ao iniciar, ao voltar ao primeiro plano e quando a conexão retorna. Em seguida, dados remotos atualizam o banco local, preservando registros com operações ainda pendentes. Sem Firebase configurado, o repositório em memória é usado para desenvolvimento, sem persistência entre sessões.

```mermaid
flowchart LR
    subgraph UI["1. Interface (Expo Router)"]
        Screens["Rotina · Conquistas · Ajustes<br/>Formulários e detalhes"]
    end

    subgraph App["2. Estado e serviços"]
        Auth["Autenticação e sessão"]
        Hooks["Hooks da rotina e formulários"]
        SyncTriggers["Tentativas ao alterar dados,<br/>abrir app, retomar ou reconectar"]
        Sync["Serviço de sincronização<br/>e hidratação"]
        Notifications["Lembretes e acompanhamento"]
    end

    subgraph Data["3. Persistência"]
        Repo["Repositório local-first"]
        SQLite["SQLite<br/>itens · conclusões · fila pendente"]
        Memory["Repositório em memória<br/>sem Firebase configurado"]
        Repo --> SQLite
        Repo -. fallback .-> Memory
        SQLite --> Sync
    end

    subgraph Remote["4. Serviços externos"]
        Firebase["Firebase Authentication<br/>Cloud Firestore"]
        OS["Notificações locais do dispositivo"]
    end

    Screens --> Auth
    Screens --> Hooks
    Hooks --> Repo
    Hooks --> Notifications
    Auth --> Firebase
    SyncTriggers --> Sync
    Sync -->|"envia operações pendentes"| Firebase
    Firebase -->|"atualiza banco local"| Sync
    Notifications --> OS
```

---

## 📁 Estrutura do Projeto

O repositório separa telas, componentes, estado da aplicação e acesso a dados:

```text
src/
├── app/                  # Rotas e telas (Expo Router)
│   └── (tabs)/           # Abas Rotina, Conquistas e Ajustes
├── components/           # Componentes de interface
│   ├── app-tabs/         # Navegação por abas
│   ├── routine/          # Componentes da rotina, formulários e detalhes
│   ├── themed-text/      # Texto com suporte ao tema
│   ├── themed-view/      # Contêineres com suporte ao tema
│   └── ui/               # Elementos de interface compartilhados
├── constants/            # Constantes da aplicação
├── contexts/             # Contextos de autenticação e estado global
├── hooks/                # Hooks da rotina, formulários e aparência
├── lib/                  # Configuração do Firebase e banco local
├── repositories/         # Repositórios local-first, SQLite e Firestore
├── services/             # Serviços, incluindo notificações
├── theme/                # Cores e configuração de aparência
├── types/                # Tipos e interfaces
└── utils/                # Funções auxiliares e conquistas
```

---

## 🚀 Instalação e Execução

### Pré-requisitos
- [Node.js](https://nodejs.org/) compatível com Expo SDK 58.
- Gerenciador de pacotes `npm`.
- Para executar no Android: Android Studio e SDK configurados, ou um aparelho/emulador com a development build instalada.
- Arquivo `.env` com as configurações do Firebase para usar autenticação e sincronização remota. Consulte `.env.example` e preencha `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`, `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` e `EXPO_PUBLIC_FIREBASE_APP_ID` com os valores do projeto Firebase da equipe. Não publique credenciais administrativas ou chaves privadas no app.

O login, o cadastro e a entrada como visitante usam Firebase e precisam de conexão. Os valores `EXPO_PUBLIC_*` são incorporados ao aplicativo; a segurança dos dados depende também das regras de acesso do Firebase, não de esconder essas configurações.

### 1. Clonar o repositório
```bash
git clone https://github.com/PedroVilelaPera/rotina..git
cd rotina.
```

### 2. Instalar as dependências
```bash
npm install
```

### 3. Execução em Desenvolvimento (Expo Dev Client)

O projeto usa notificações locais e módulos nativos; para testar esses recursos, execute-o com a development build. Se ainda não tiver uma instalada, gere uma pelo EAS com `eas build --platform android --profile development` ou compile localmente com Android Studio/SDK usando `npm run android`.

#### Opção A: Compilar e abrir no Android conectado ou emulador
```bash
npm run android
```

#### Opção B: Iniciar o Metro Bundler com a development build já instalada
```bash
npm start
```
Conecte o aparelho à mesma rede do computador e abra o projeto pela development build. No emulador Android, também é possível pressionar `a` no terminal do Metro.

### Comandos de Atalho
- Iniciar servidor de desenvolvimento: `npm start`
- Compilar e executar no Android: `npm run android`
- Iniciar versão Web: `npm run web`
- Gerar APK de preview pelo EAS: `npm run build:android:preview`

---

## 🔍 Verificação Técnica & Linters

Para validar a tipagem, analisar o código e executar os testes automatizados. A suíte cobre regras e fluxos de autenticação, rotina, conclusões, persistência local e sincronização, notificações, conquistas, configuração Firebase/EAS e regras do Firestore:

```bash
# Verificação de tipos TypeScript
npx tsc --noEmit

# Análise estática com ESLint
npm run lint

# Testes automatizados
npm test
```

Para uma verificação manual básica, entre ou crie uma conta, adicione um hábito e uma tarefa, marque e desmarque uma conclusão, teste um lembrete e abra Conquistas. Depois, repita a criação e a edição sem conexão, encerre e reabra o app offline para conferir os dados locais e reconecte para permitir a sincronização.

### Limitações Conhecidas
- A rotina offline depende de os dados já estarem salvos localmente no dispositivo. Uma instalação nova ou a limpeza dos dados do app não terá a cópia local anterior.
- Autenticação e criação de sessão precisam de internet. Sem configuração Firebase, o modo em memória serve para desenvolvimento e os dados não persistem ao reiniciar o app.
- A sincronização com Firestore é tentada enquanto o app está ativo, ao iniciar, ao retomar e ao detectar reconexão; não há sincronização nativa garantida com o app encerrado.
- As notificações são locais ao dispositivo. O acompanhamento de hábitos pendentes aparece dentro do app quando ele é aberto após o horário configurado.

---

## 👥 Equipe & Frentes de Desenvolvimento

- **Autenticação & Infraestrutura:** Álvaro Kayc (`@alvarokaycss`)
- **Rotina & Core:** João Guilherme Barros (`@JoaoGuiBarros`)
- **Lembretes & Conquistas:** Pedro Vilela Pereira (`@PedroVilelaPera`)
- **Orientação / Docente:** Profa. Mayana Duarte (Desenvolvimento Mobile II — IFPE Campus Garanhuns)
