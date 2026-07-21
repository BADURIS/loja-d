# AURA - Haute Couture (E-commerce Feminino Premium)

AURA é uma plataforma de e-commerce premium de moda feminina de alta costura, desenvolvida do zero com uma arquitetura moderna, escalável, desacoplada e segura.

O projeto combina um backend robusto em **ASP.NET Core 9 (C#)** com foco em Clean Architecture, CQRS e segurança OWASP, a um frontend ultra-responsivo e performático em **Next.js 15 (React)** focado em conversão e experiência visual de altíssimo padrão.

---

## 💎 Identidade Visual & Design System

A AURA utiliza uma paleta de cores harmoniosa e elegante para transmitir luxo, sofisticação e confiança:

*   **Branco:** `#FFFFFF`
*   **Off White:** `#FAF8F5`
*   **Bege Luxo:** `#E8DCCF`
*   **Dourado:** `#C8A46A`
*   **Preto Premium:** `#111111`
*   **Cinza Claro:** `#F4F4F4`

### Tipografia:
*   **Títulos:** Playfair Display (Editorial, elegante)
*   **Subtítulos:** Cormorant Garamond (Delicado, clássico)
*   **Textos:** Inter (Moderno, alta legibilidade)

---

## 🛠️ Stack Tecnológica

### Backend (API):
*   **Framework:** ASP.NET Core 9 (C#)
*   **Arquitetura:** Clean Architecture (DDD, SOLID)
*   **Padrões:** CQRS (Command Query Responsibility Segregation), Mediator Pattern, Repository Pattern, Unit of Work
*   **Bibliotecas de Auxílio:** MediatR, FluentValidation, AutoMapper
*   **Autenticação:** JWT com Refresh Tokens em Cookies HTTP-Only
*   **Banco de Dados:** PostgreSQL (Entity Framework Core)
*   **Cache Distribuído:** Redis
*   **Mensageria:** RabbitMQ (Event Driven Architecture para criação/atualização de pedidos)
*   **Monitoramento:** Serilog (Structured Logging) & OpenTelemetry

### Frontend (Web App):
*   **Framework:** Next.js 15 (App Router)
*   **Linguagem:** TypeScript
*   **Estilização:** TailwindCSS (Custom Design System)
*   **Animações:** Framer Motion, GSAP & Lenis Scroll
*   **Gerenciamento de Estado:** Zustand (Carrinho, Autenticação, Wishlist)
*   **Data Fetching:** React Query (TanStack Query)
*   **SEO:** Otimizado com SSR, metadados dinâmicos e schemas estruturados JSON-LD

---

## 🐳 Como Executar Localmente (Docker Compose)

O projeto está totalmente containerizado e pronto para rodar com um único comando. Certifique-se de que possui o **Docker** e o **Docker Compose** instalados.

1.  Clone o repositório e navegue até a pasta raiz:
    ```bash
    cd "LOJA D"
    ```
2.  Suba toda a infraestrutura (PostgreSQL, Redis, RabbitMQ, API e Frontend):
    ```bash
    docker-compose up -d --build
    ```
3.  Acesse as portas no navegador:
    *   **Frontend (Loja Virtual):** [http://localhost:3000](http://localhost:3000)
    *   **Backend Swagger API Documentation:** [http://localhost:5000/swagger](http://localhost:5000/swagger)
    *   **RabbitMQ Dashboard:** [http://localhost:15672](http://localhost:15672) (Usuário: `aura_guest`, Senha: `AuraGuestPass2026!`)

---

## 🧪 Rodando os Testes

O pipeline de CI/CD automatizado executa os testes do backend e linter do frontend. Você pode rodá-los localmente dentro do docker ou de forma nativa se tiver as ferramentas:

### Testes do Backend (.NET Core 9):
```bash
# Executa os testes unitários e de integração
dotnet test backend/LojaD.sln
```

### Testes e Validação do Frontend (Next.js):
```bash
cd frontend
npm run lint
npm run build
```

---

## 🔒 Segurança & OWASP Top 10

A plataforma foi arquitetada seguindo as melhores práticas de segurança corporativa:
1.  **Proteção XSS:** Tokens JWT de acesso são de expiração curta, e os Refresh Tokens são armazenados no navegador utilizando cookies seguros com as flags `HttpOnly`, `Secure` e `SameSite=Strict`.
2.  **Proteção SQL Injection:** Uso rigoroso de Entity Framework Core com consultas parametrizadas por padrão.
3.  **Rate Limiting:** Proteção ativa contra força bruta na API em rotas críticas (como Login e Checkout).
4.  **CORS:** Configuração de políticas estritas permitindo comunicação de origens confiáveis.
5.  **Criptografia de Senhas:** Senhas armazenadas com hashing forte utilizando BCrypt com salt.

---

## 🚀 Progresso do Projeto & Roadmap (Rumo aos 100%)

Para que a plataforma **AURA** esteja 100% concluída e pronta para produção, mapeamos o status atual e o backlog de tarefas a serem realizadas:

### 📋 Status Atual (O que já está pronto)
*   **Arquitetura Base:** Backend estruturado em Clean Architecture e Frontend Next.js 15 configurado.
*   **Banco de Dados & Seed:** Modelagem relacional do banco no PostgreSQL com migrações e dados iniciais prontos.
*   **Autenticação JWT:** Fluxo completo de login, registro e refresh token em Cookies HTTP-Only.
*   **Catálogo de Produtos:** Listagem de produtos na Home e visualização dinâmica por Slug integrada à API.
*   **Carrinho & Wishlist:** Gerenciamento local e em memória usando stores Zustand no frontend.
*   **Mensageria & Cache:** Integração com RabbitMQ para eventos de pedido e Redis para cache de dados.

---

### 🛠️ Backlog de Implementação (O que falta fazer)

#### 1. Frontend (Next.js 15)
- [ ] **Fluxo de Checkout Completo (Página `/checkout`):**
  - Implementar a tela para inserção dos dados de entrega (com preenchimento automático via busca de CEP).
  - Listagem e escolha dos métodos de envio (calculando prazos e fretes).
  - Tela de fechamento de pedido com escolha do método de pagamento (PIX, Cartão e Boleto).
- [ ] **Página de Sucesso do Pedido (Página `/checkout/success`):**
  - Exibição de confirmação da compra, exibição de QR Code do PIX/Código de Barras ou confirmação de cartão aprovado.
- [ ] **Página de Catálogo Geral e Busca Avançada (Página `/shop` ou `/search`):**
  - Listagem geral de produtos com paginação, barra de pesquisa e filtros interativos por categoria, cor, tamanho e faixa de preço.
- [ ] **Painel do Cliente ("Minha Conta"):**
  - Histórico de pedidos realizados com rastreamento detalhado de envio (separado, faturado, enviado, entregue).
  - Visualização de dados do perfil e gerenciamento de endereços.
  - Tela de pontos e recompensas do Programa de Fidelidade (**Loyalty**).
- [ ] **Ajuste e Polimento da Página de Produto:**
  - Correção na chamada do botão "Adicionar aos Favoritos" na página de detalhes do produto (ajustando para a store do Zustand).
  - Integração do componente de **Avaliações (Reviews)** exibindo a média de estrelas e listando depoimentos de clientes a partir da API.

#### 2. Backend (ASP.NET Core 9 API)
- [ ] **Integração com Gateway de Pagamento:**
  - Acoplar uma biblioteca ou serviço real para integração com gateways de pagamento (ex.: Stripe, Asaas ou Pagar.me).
  - Criar Webhooks para receber atualizações do gateway sobre pagamentos aprovados, recusados ou reembolsados.
- [ ] **Consumidores do RabbitMQ (Background Workers):**
  - Implementar um `BackgroundService` em segundo plano para consumir mensagens da fila de novos pedidos (`OrderCreated`).
  - Processamento assíncrono para validação de estoque, faturamento de pedidos e disparo do fluxo logístico.
- [ ] **Módulo de Notificações Transacionais:**
  - Disparo automático de e-mails ou mensagens (WhatsApp) ao cliente sobre mudanças de status (pedido recebido, pagamento aprovado, postado nos Correios).
- [ ] **Backoffice / Dashboard de Administração:**
  - Endpoints administrativos seguros para que lojistas possam cadastrar produtos, gerenciar estoque, banners promocionais e atualizar status dos pedidos de forma manual.

#### 3. Infraestrutura & DevOps
- [ ] **Configuração do Pipeline CI/CD:**
  - GitHub Actions configurado para rodar o build e os testes automatizados da API .NET e o lint/build do Next.js antes de aceitar commits na branch principal.
- [ ] **Certificados SSL e Ambiente Cloud:**
  - Configuração do Nginx ou Traefik com suporte a HTTPS para deploy seguro em nuvem.

