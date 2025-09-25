# Teste Técnico - API de Gerenciamento de Estoque

API RESTful desenvolvida como parte do processo seletivo para a vaga de Assistente de Desenvolvimento. A aplicação permite o gerenciamento completo de categorias, produtos e movimentações de estoque de um armazém, seguindo todos os requisitos funcionais e não-funcionais propostos.

## Tecnologias Utilizadas

* **Runtime:** Node.js v18+
* **Framework:** NestJS
* **Linguagem:** TypeScript
* **ORM:** Prisma
* **Banco de Dados:** SQLite

## Principais Funcionalidades Implementadas

* ✅ **Gerenciamento de Categorias (RF001):** CRUD completo para categorias, com regra de negócio para impedir exclusão de categorias com produtos vinculados.
* ✅ **Gerenciamento de Produtos (RF002):** CRUD completo para produtos, com validação de SKU único e vínculo obrigatório a uma categoria.
* ✅ **Controle de Estoque (RF003):**
    * Criação automática de registro de estoque ao criar um produto.
    * Endpoints para registrar entradas e saídas de mercadorias.
    * Endpoints para consultar o estoque atual e o histórico de movimentações.
* ✅ **Regras de Negócio (RF004):**
    * Prevenção de estoque negativo.
    * Garantia de unicidade para SKU de produto e nome de categoria.
    * Uso de transações para garantir a atomicidade de operações críticas (criação de produto/estoque, movimentações de estoque).
* ✅ **Logging (RNF004):** Registro de logs para todas as operações críticas (criação, atualização e remoção) em todos os módulos.

## Instalação e Setup

Siga os passos abaixo para executar a aplicação localmente.

1.  **Clone o repositório:**
    ```bash
    git clone [https://github.com/luvasvi/teste-tecnico-armazem-api.git](https://github.com/luvasvi/teste-tecnico-armazem-api.git)
    ```
2.  **Navegue até a pasta do projeto:**
    ```bash
    cd teste-tecnico-armazem-api
    ```
3.  **Instale as dependências:**
    ```bash
    npm install
    ```
4.  **Execute as migrações do Prisma para criar o banco de dados SQLite:**
    ```bash
    npx prisma migrate dev
    ```

## Executando a Aplicação

Para iniciar a aplicação em modo de desenvolvimento (com watch mode), execute:

```bash
npm run start:dev
```

A API estará disponível para receber requisições em `http://localhost:3000`.

## Documentação dos Endpoints da API

---
### Categorias (`/categories`)

| Funcionalidade | Método | Endpoint | Corpo (Body) de Exemplo |
| :--- | :--- | :--- | :--- |
| Criar Categoria | `POST` | `/` | `{ "name": "Frios" }` |
| Listar Categorias | `GET` | `/` | N/A |
| Buscar Categoria por ID| `GET` | `/:id` | N/A |
| Atualizar Categoria | `PATCH`| `/:id` | `{ "name": "Congelados" }` |
| Remover Categoria | `DELETE`| `/:id` | N/A |

---
### Produtos (`/products`)

| Funcionalidade | Método | Endpoint | Corpo (Body) de Exemplo |
| :--- | :--- | :--- | :--- |
| Criar Produto | `POST` | `/` | `{ "sku": "SKU-123", "name": "Pizza", "categoryId": 1 }` |
| Listar Produtos | `GET` | `/` | N/A |
| Buscar Produto por ID| `GET` | `/:id` | N/A |
| Atualizar Produto | `PATCH`| `/:id` | `{ "name": "Pizza de Calabresa" }` |
| Remover Produto | `DELETE`| `/:id` | N/A |

---
### Estoque (`/stock`)

| Funcionalidade | Método | Endpoint | Corpo (Body) de Exemplo |
| :--- | :--- | :--- | :--- |
| Registrar Entrada | `POST` | `/entry` | `{ "productId": 1, "quantity": 10 }` |
| Registrar Saída | `POST` | `/exit` | `{ "productId": 1, "quantity": 3 }` |
| Listar Todos os Estoques| `GET` | `/` | N/A |
| Buscar Estoque por Produto| `GET` | `/:productId` | N/A |
| Ver Histórico por Produto| `GET` | `/history/:productId`| N/A |