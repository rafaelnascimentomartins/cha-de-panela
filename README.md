# Lista de Presentes & Planejamento de Evento (Chá de Panela / Casamento)

Aplicação web completa para gestão de lista de presentes e organização de eventos, composta por uma **vitrine pública para convidados** e um **painel administrativo** para gerenciamento de itens, acompanhamento de reservas, personalização visual em tempo real e recebimento via Pix.

---

## Principais Funcionalidades

### Vitrine do Convidado (`/`)
- **Catálogo interativo:** Filtragem por categoria, filtro de "Apenas disponíveis", ordenação por preço (menor/maior) e visualização dos links sugeridos de compra.
- **Reserva com identificação:** Cadastro/recuperação rápida do convidado por nome e WhatsApp (persistido em `localStorage` e Firestore), permitindo deixar um recado carinhoso ao casal.
- **Acesso às próprias reservas:** Botão *"Entrar / Minhas reservas"* no topo da página para recuperar reservas em qualquer navegador ou dispositivo, mesmo que todos os itens já estejam reservados.
- **Presente via Pix:** Modal dedicado com exibição do QR Code, botão de copiar chave Pix com um clique e dados do favorecido.
- **Identidade visual dinâmica:** Aplicação automática da cor principal, fonte do Google Fonts e foto inicial do casal configuradas no painel admin.

### Painel Administrativo (`/admin`)
- **Dashboard de indicadores (KPIs):** Total de presentes, itens reservados, itens disponíveis e valor total arrecadado em reservas.
- **Gestão de presentes:** Cadastro, edição, exclusão (bloqueada para itens já reservados) e liberação manual de reservas.
- **Importação em lote via Excel (`.xlsx`):** Upload de planilha com duas abas (`Presentes` e `Links`), validação relacional de integridade ("tudo ou nada") e limite de até 300 linhas por importação.
- **Convidados & Recados:** Listagem de reservas com link direto para o WhatsApp do convidado e mensagens enviadas.
- **Configurações do Site & Pix:** Edição de dados do evento, chave Pix, upload local com substituição automática da foto do casal e do QR Code Pix, seletor de cor principal e escolha de fonte do Google Fonts com fallback seguro.

---

## Stack Tecnológica

- **Framework:** Next.js (App Router) + React + TypeScript
- **Estilização:** Tailwind CSS + CSS Custom Properties (`--color-primary`)
- **Banco de Dados:** Firebase Firestore
- **Ícones:** Lucide React
- **Planilhas:** SheetJS (`xlsx`) para leitura/validação de importação em lote
- **Armazenamento de Mídia Local:** API Route Next.js (`/api/upload-local`) gravando em `public/uploads/`

---

## Estrutura de Pastas

```text
src/
├── app/
│   ├── (vitrine)/                    # Route Group da página inicial (rota /)
│   │   ├── hooks/
│   │   │   └── useVitrine.ts         # Estado, filtros, reservas e modais da vitrine
│   │   └── page.tsx
│   ├── admin/                        # Painel administrativo (rota /admin)
│   │   ├── components/
│   │   │   ├── AdminLogin.tsx
│   │   │   └── tabs/
│   │   │       ├── TabAdminConfiguracao.tsx
│   │   │       └── TabAdminVisitantes.tsx
│   │   └── page.tsx
│   ├── api/
│   │   └── upload-local/
│   │       └── route.ts              # Upload local (casal/pix) com exclusão da versão anterior
│   ├── globals.css
│   └── layout.tsx
├── core/
│   ├── entities/                     # Tipagens de domínio (Produto, Visitante, AdminConfiguracao)
│   ├── resources/                    # Textos, labels e constantes de UI
│   └── services/                     # Camada de integração com Firestore
└── shared/
    └── components/
        ├── AplicadorTemaSite.tsx     # Injeção segura de cor e Google Fonts
        ├── cards/
        └── modals/