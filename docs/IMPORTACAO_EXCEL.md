# Guia de Importação em Lote via Excel (`.xlsx`)

O painel administrativo suporta o cadastro em lote de presentes a partir de uma planilha Excel (`.xlsx`) estruturada em **duas abas relacionais**.

---

## 1. Estrutura Obrigatória da Planilha

O arquivo deve conter exatamente duas abas com os nomes **`Presentes`** e **`Links`**:

### Aba 1: `Presentes`
| Coluna | Obrigatória | Descrição | Exemplo |
| :--- | :---: | :--- | :--- |
| `id_importacao` | Sim | Identificador único numérico ou textual usado para vincular os links da Aba 2 | `1` ou `ITEM-01` |
| `titulo` | Sim | Nome do presente exibido na vitrine | `Jogo de Panelas Antiaderente` |
| `descricao` | Não | Detalhes, voltagem, cor ou observações | `5 peças, cor grafite` |
| `preco` | Sim | Valor numérico em reais | `349.90` |
| `categoriaId` | Sim | ID exato de uma categoria cadastrada no sistema | `cozinha` |
| `urlImagem` | Sim | URL pública da foto do produto | `https://exemplo.com/panela.jpg` |

### Aba 2: `Links`
| Coluna | Obrigatória | Descrição | Exemplo |
| :--- | :---: | :--- | :--- |
| `id_importacao` | Sim | Deve corresponder a um `id_importacao` existente na aba `Presentes` | `1` ou `ITEM-01` |
| `loja` | Sim | Nome da loja onde o convidado pode comprar | `Amazon` |
| `url` | Sim | Link direto para o produto na loja | `https://www.amazon.com.br/...` |

*(Um mesmo presente pode ter 0, 1 ou vários links associados na aba `Links` repetindo o mesmo `id_importacao`.)*

---

## 2. Regras de Validação e Integridade

A importação opera no modelo **"tudo ou nada"**: se houver qualquer erro de validação em qualquer linha das duas abas, nenhum registro é gravado no Firestore e o modal exibe a lista detalhada dos erros por aba e número de linha.

1. **Limite de volume:** Máximo de **300 linhas** por importação.
2. **Chave primária (`id_importacao`):** Não pode haver `id_importacao` duplicado ou vazio na aba `Presentes`.
3. **Integridade referencial (Chave Estrangeira):** Todo `id_importacao` informado na aba `Links` deve existir na aba `Presentes`.
4. **Categorias válidas:** O campo `categoriaId` deve corresponder exatamente a um dos IDs definidos em `src/core/entities/produto-categoria.ts`.
5. **Preços e URLs:** O preço deve ser um número válido maior que zero e as URLs de imagem/loja devem estar preenchidas corretamente.