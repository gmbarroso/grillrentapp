# Seu.Zé — Gestão Condominial

O `grillrentapp_v2` é o aplicativo web do Seu.Zé. Moradores podem reservar
espaços, acompanhar avisos e falar com a administração. Administradores também
podem gerenciar moradores, recursos, reservas, mensagens e configurações.

O projeto irmão `grillrentapp` contém a versão antiga da Chácara Sacopã.

## Como executar localmente

Use Node.js 22.12 ou superior. Abra um terminal para cada serviço:

```bash
cd ~/Desktop/Projects/grillrentapi
npm run start:dev
```

```bash
cd ~/Desktop/Projects/grillrentbff_v2
npm run start:dev
```

```bash
cd ~/Desktop/Projects/grillrentapp_v2
npm install
npm run dev
```

Abra `http://localhost:5173/login`, ou a porta indicada pelo Vite.

Na configuração local atual, a API usa a porta 3000, o BFF usa a porta 3001 e o
aplicativo usa a porta 5173. A API e o BFF precisam acessar os bancos definidos
em seus respectivos arquivos `.env`.

No `.env` do aplicativo, use:

```env
NODE_ENV=development
REACT_APP_ENVIRONMENT=local
REACT_APP_BFF_URL=http://localhost:3001
```

Depois de alterar o `.env`, reinicie o Vite.

## Funcionalidades

- Autenticação, recuperação de senha e configuração de primeiro acesso.
- Reservas de espaços por hora ou por dia inteiro.
- Avisos do condomínio e acompanhamento de leitura.
- Perfil do morador e alteração de senha.
- Contato com a administração, com anexos de imagem.
- Administração de moradores, recursos, reservas, avisos e mensagens.
- Identidade do condomínio, integração com WhatsApp e entrega de e-mails.
- Temas claro, escuro e automático, com navegação adaptada ao celular.

## Idioma

O padrão é português do Brasil (`pt-BR`), definido em `src/i18n.ts` e no HTML.
O idioma do navegador e preferências antigas salvas não substituem esse padrão.
As traduções da interface ficam em `src/locales/pt/translation.json`.
Os catálogos de inglês e espanhol continuam disponíveis para uso explícito.
Datas, horários e nomes dos meses seguem o padrão brasileiro; as reservas usam
o fuso `America/Sao_Paulo`.

## Tecnologias

React 18, TypeScript, Vite, React Router, i18next, SWR, Tailwind CSS, shadcn/ui
e ícones Lucide React.

## Organização do código

- `src/pages`: páginas de moradores e administração.
- `src/components`: componentes visuais compartilhados.
- `src/components/ui`: componentes base do shadcn e controles compatíveis.
- `src/hooks`: consultas e operações com a API.
- `src/context`: autenticação, tema, carregamento e notificações.
- `src/types`: tipos compartilhados.
- `src/locales`: catálogos de tradução.
- `src/lib/styles.ts`: composição das receitas de classes Tailwind.
- `src/global.css` e `src/variables.css`: variáveis e padrões globais.
- `src/tailwind.css`: integração das variáveis com os componentes.
- `src/index.css`: fontes, tipografia e importações globais.

## Padrão visual

Todas as páginas usam Tailwind v4 com o prefixo `tw:`. Os componentes base
incluem botão, campo de texto, cartão, indicador, diálogo, tabela, área de
texto, dica de ajuda e esqueleto de carregamento. O código do shadcn foi
adaptado do registro oficial `new-york-v4`.

Os adaptadores Button, Modal, Drawer, AuthCard, Tooltip e Skeleton preservam as
APIs utilizadas pelos formulários e fluxos existentes. NativeSelect mantém os
eventos nativos dos campos de seleção.

Os arquivos `*.styles.ts` guardam receitas reutilizáveis de layout e estados.
Use componentes e variantes para novos controles e classes semânticas como
`tw:bg-card`, `tw:text-muted-foreground` e `tw:border-border` para aparência.
Posições medidas em tempo de execução continuam usando estilos dinâmicos.

Não há folhas CSS por página ou componente. Os quatro CSS globais concentram
as variáveis, fontes, padrões de elementos e importações do Tailwind. Os
padrões de elementos se aplicam ao conteúdo e aos portais por meio da classe
`.shadcn-pilot`, sem ativar o reset global Preflight.

## Validação

```bash
npm run build
npm test -- --run
```

Ao alterar componentes compartilhados, revise os temas claro e escuro, a
navegação no celular, o foco do teclado nos diálogos, a validação de
formulários, o envio de imagens e a confirmação de reservas.

## Licença e contato

Consulte o arquivo de licença do repositório, quando disponível.
Contato do projeto: [Guilherme Barroso](mailto:barroso.guilherme@gmail.com).
