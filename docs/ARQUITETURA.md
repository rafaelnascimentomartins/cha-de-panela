---

### 2. `docs/ARQUITETURA.md`

```markdown
# Arquitetura e Regras de Negócio

Este documento detalha a organização interna do código, o fluxo de dados entre a interface e o Firebase Firestore e o funcionamento dos recursos dinâmicos.

---

## 1. Organização em Camadas

O projeto segue uma separação clara entre **roteamento/UI (`app/`)**, **domínio/serviços (`core/`)** e **componentes reutilizáveis (`shared/`)**:

- **`src/app/(vitrine)/`**: Utiliza *Route Groups* do Next.js para isolar os arquivos da vitrine em uma pasta própria sem alterar a URL raiz (`/`). Toda a lógica de estado, filtragem e modais fica encapsulada no hook `useVitrine.ts`.
- **`src/app/admin/`**: Concentra a autenticação de sessão (`sessionStorage`), indicadores e abas administrativas (`Presentes`, `Convidados & Recados`, `Configurações & Pix`).
- **`src/core/entities/`**: Define os contratos TypeScript (`Produto`, `Visitante`, `AdminConfiguracao`, `CATEGORIAS_PRODUTO`).
- **`src/core/services/`**: Isola as chamadas ao Firestore (`produto.service.ts`, `visitante.service.ts`, `admin-configuracao.service.ts`).
- **`src/shared/components/`**: Componentes desacoplados como cards de produto, modais de reserva/Pix/login e o aplicador global de tema.

---

## 2. Sistema de Tema Dinâmico (`AplicadorTemaSite.tsx`)

As personalizações visuais salvas na coleção de configurações do Firestore são aplicadas dinamicamente no cliente sem necessidade de rebuild:

- **Cor Principal (`corPrimaria`):**
  - Validada contra o padrão hexadecimal (`#RGB` ou `#RRGGBB`).
  - Injeta `--color-primary` e calcula automaticamente `--color-primary-hover` (escurecendo 12% do tom base) no `document.documentElement`.
  - Caso o valor salvo seja inválido ou ausente, aplica o fallback padrão (`#b45309`).
- **Tipografia (`fontePrincipal`):**
  - Sanitiza o nome da fonte e injeta dinamicamente uma tag `<link id="tema-fonte-dinamica">` apontando para a API do Google Fonts.
  - Utiliza `document.fonts.load()` e `document.fonts.check()` para confirmar que a fonte existe e foi carregada antes de aplicá-la ao `document.body`. Se a fonte não existir no Google Fonts (erro 404), mantém a fonte padrão (`Inter`) sem quebrar o layout.

---

## 3. Gerenciamento Local de Mídia (`/api/upload-local`)

Para evitar dependência de buckets externos pagos para os ativos institucionais do evento, o sistema gerencia duas imagens dinâmicas diretamente no servidor (`public/uploads/`):

- **`casal`**: Foto inicial exibida no cabeçalho da vitrine.
- **`pix`**: Imagem do QR Code exibida no modal de pagamento Pix.

### Fluxo da API (`POST /api/upload-local`)
1. Valida o `tipo` (`"casal"` ou `"pix"`), o MIME type (`image/jpeg`, `image/png`, `image/webp`, `image/gif`) e o tamanho máximo de **5 MB**.
2. Varre `public/uploads/` e exclui automaticamente qualquer arquivo anterior com o prefixo `${tipo}-`, evitando acúmulo de arquivos órfãos em disco.
3. Grava o novo arquivo no formato `${tipo}-${Date.now()}.${extensao}` (o timestamp evita problemas de cache no navegador) e retorna a URL pública `/uploads/...`.
4. O caminho retornado só é persistido no Firestore quando o administrador clica em **Salvar configurações**.

---

## 4. Fluxo de Identificação e Reserva do Convidado

1. **Identificação:** O convidado informa nome e telefone (ao tentar reservar um item ou clicando em *"Entrar / Minhas reservas"* no topo da vitrine).
2. **Persistência:** O serviço registra/recupera o convidado no Firestore e salva o objeto `{ id, nome, telefone }` na chave `cha_visitante` do `localStorage`.
3. **Reserva:** Ao confirmar um presente, o documento do produto recebe `visitanteId` e `mensagemReserva`.
4. **Exclusão/Liberação:** Apenas o próprio convidado (via vitrine) ou o administrador (via `/admin`) podem liberar um item já reservado. Produtos reservados não podem ser excluídos pelo admin até que a reserva seja liberada.