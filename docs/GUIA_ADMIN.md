# Manual do Painel Administrativo (`/admin`)

Este guia descreve todas as operações disponíveis para os organizadores do evento no painel administrativo.

---

## 1. Acesso ao Painel

1. Acesse `http://seu-dominio/admin` (ou clique no ícone discreto no rodapé da vitrine).
2. Informe a senha administrativa configurada. A sessão permanece ativa enquanto a aba/janela do navegador estiver aberta (`sessionStorage`).

---

## 2. Aba "Presentes"

- **Indicadores (KPIs):** No topo da tela, acompanhe em tempo real a quantidade total de presentes, quantos já foram reservados, quantos seguem disponíveis e a soma financeira dos itens reservados.
- **Cadastrar Presente (`+ Novo presente`):** Preencha título, descrição, categoria, preço estimado, URL da imagem e links sugeridos de lojas.
- **Importar Planilha:** Permite cadastrar múltiplos presentes de uma só vez a partir de um arquivo `.xlsx` (veja os detalhes em [IMPORTACAO_EXCEL.md](IMPORTACAO_EXCEL.md)).
- **Filtros e Busca:** Filtre por status (*Todos*, *Reservados*, *Disponíveis*), por categoria, ordene por nome/preço ou busque pelo nome do presente ou do convidado.
- **Ações por item:**
  - **Editar:** Atualiza qualquer dado do presente.
  - **Liberar reserva:** Disponível para itens reservados (exige clique duplo de confirmação para evitar liberações acidentais).
  - **Excluir:** Disponível apenas para itens que **não** estão reservados.

---

## 3. Aba "Convidados & Recados"

Reúne todos os presentes já reservados em uma visão focada nos convidados:
- Exibe o nome do convidado, o presente escolhido e o recado deixado.
- Disponibiliza botão de contato direto via **WhatsApp** (`wa.me/55...`) com o telefone informado pelo convidado.

---

## 4. Aba "Configurações & Pix"

### Configurações do Pix
- Defina o **tipo de chave** (*E-mail*, *Celular*, *CPF*, *Chave Aleatória*), a **chave Pix**, o **nome do titular** e o **banco**.
- **QR Code Pix:** Clique em **Anexar QR Code** para enviar a imagem (JPG, PNG, WEBP ou GIF até 5 MB). A imagem anterior é substituída automaticamente.

### Informações do Evento
- Altere o **nome do casal**, **data e horário**, **nome do local**, **endereço completo**, **link do Google Maps** e a **mensagem de boas-vindas**.

### Configurações do Site (Aparência & Foto do Casal)
- **Cor Principal do Site:** Escolha uma das cores sugeridas ou clique no seletor livre/campo hexadecimal (`#RRGGBB`).
- **Fonte Principal (Google Fonts):** Selecione uma fonte na lista de sugestões ou digite o nome exato de qualquer fonte disponível no Google Fonts (ex.: `Montserrat`, `Great Vibes`, `Playfair Display`).
- **Foto Inicial do Casal:** Clique em **Anexar foto do casal** para substituir a foto redonda exibida no topo da vitrine.

> **Importante:** Após anexar a foto do casal, o QR Code ou alterar cores e textos, clique sempre no botão **Salvar configurações** no final da página para gravar as alterações no banco de dados.