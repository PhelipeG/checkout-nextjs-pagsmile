# Minha Loja — Checkout front-end com Pagsmile (sandbox)

Mini e-commerce **100% front-end** feito para o desafio técnico _Front-end Júnior_ da Juntos Se Faz: catálogo, carrinho, formulário com validação e fluxo de pagamento com o gateway **Pagsmile** em ambiente de testes.

- **Stack:** Next.js 16 (export estático), React 19, TypeScript, Tailwind CSS 4, React Hook Form + Zod, Vitest + Testing Library.
- **Bibliotecas de apoio:** Zustand (estado do carrinho e do checkout), ESLint com `eslint-plugin-import` (regras de importação), Prettier (formatação) e Husky (checa formatação, lint e testes antes de cada commit).
- **Sem back-end:** não existe API, servidor nem Server Action neste projeto, como o enunciado pede. Um script (`npm run check:static`) roda antes do build e falha se encontrar esse tipo de código.

## Status da integração com a Pagsmile (leia primeiro)

Esta seção descreve com exatidão o que foi e o que **não** foi verificado.

**O que foi implementado**

- Adaptador real do **SDK de navegador da Pagsmile** (`src/lib/payment/pagsmile-gateway.ts`): carrega `pagsmile.min.js`, chama `Pagsmile.setPublishableKey` (região `BRA`, `app_id` e `public_key` públicos) e `createOrder`, com os campos do cartão lidos pelo SDK.
- As credenciais vêm de variáveis `NEXT_PUBLIC_*`. Sem elas, o app roda em **modo demonstração** (mock identificado na tela).

**O que depende de servidor e está simulado**

- O SDK exige um `prepay_id`, que só pode ser criado no servidor (`POST /trade/create`, com a chave secreta). Como o enunciado proíbe servidor próprio, esse passo fica atrás da interface `PrepayIdProvider` (`src/lib/payment/prepay.ts`) e hoje usa `MockPrepayIdProvider`, que gera um id falso e se declara como mock.
- Por isso a tela mostra **"Modo demonstração"** e o resultado de sucesso se chama **"Pedido simulado concluído"**. Nenhuma aprovação real é simulada como se fosse real.
- A confirmação final de um pagamento na Pagsmile depende da consulta `/trade/query`, também no servidor. O adaptador diz isso na mensagem de sucesso.

**O que foi testado contra o sandbox (29/12/2026)**

- Com `app_id` fictício, o SDK real carregou no navegador, inicializou e enviou a requisição para `gateway-test.pagsmile.com/trade/prepare-js`.
- O sandbox respondeu `40002 / missing-signature-config`, recusando o app fictício. A interface tratou o erro e mostrou o estado de falha com opção de tentar de novo.

**O que NÃO foi testado**

- Nenhum pagamento foi aprovado, e eu não tive credenciais válidas de sandbox. O comportamento com um `app_id` real e um `prepay_id` válido **não foi verificado**.

A equipe do desafio confirmou por e-mail (29/12/2026) que, sem acesso às credenciais de sandbox, é aceitável implementar o SDK com variáveis configuráveis e usar um mock claramente identificado para a etapa que depende do servidor.

## Como rodar

Requisitos: Node.js 22 ou superior (desenvolvido e testado com Node 22).

```bash
npm install
npm run dev        # http://localhost:3000
```

Para gerar o site estático (pasta `out/`):

```bash
npm run build
```

### Variáveis de ambiente

Copie `.env.example` para `.env.local` (ele não vai para o Git):

| Variável                          | Para quê                           |
| --------------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_PAGSMILE_APP_ID`     | `app_id` da Pagsmile (público)     |
| `NEXT_PUBLIC_PAGSMILE_PUBLIC_KEY` | `public_key` da Pagsmile (público) |
| `NEXT_PUBLIC_PAGSMILE_ENV`        | `sandbox` (padrão) ou `prod`       |

Sem `APP_ID` e `PUBLIC_KEY`, o app usa o mock de demonstração (com seletor de cenário: aprovado ou falha).

> **Somente valores públicos.** Tudo que começa com `NEXT_PUBLIC_` vai para o bundle do navegador. A chave secreta (`security_key`) nunca entra no projeto, e o `check:static` falha o build se encontrar essa referência no código.

### Scripts

| Comando                | O que faz                                                                    |
| ---------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`          | Servidor de desenvolvimento                                                  |
| `npm run build`        | Checa código de servidor e gera o site estático                              |
| `npm test`             | Testes (Vitest)                                                              |
| `npm run typecheck`    | TypeScript sem emitir arquivos                                               |
| `npm run lint`         | ESLint                                                                       |
| `npm run check:static` | Falha se houver Route Handler, `"use server"` ou referência a `security_key` |

## Como funciona

```
src/
├─ app/               página (export estático)
├─ components/        UI: produtos, carrinho, formulário, campos do cartão, status
├─ hooks/use-checkout liga a máquina de estados ao gateway
├─ data/products.ts   catálogo fixo
└─ lib/
   ├─ cart.ts, cpf.ts, format.ts, checkout-schema.ts   regras puras
   └─ payment/
      ├─ types.ts            contrato PaymentGateway
      ├─ checkout-state.ts   máquina de estados
      ├─ mock-gateway.ts     gateway de demonstração
      ├─ pagsmile-*.ts       adaptador do SDK, config e carregador do script
      ├─ prepay.ts           ponto onde o servidor entraria
      └─ create-gateway.ts   escolhe mock ou Pagsmile
```

**Fluxo de estados:** `idle → loading → started → success | cancelled | failed`. Transições inválidas são ignoradas, então um clique duplo em "Pagar" não inicia dois pagamentos. Depois de falha ou cancelamento, é possível tentar de novo.

**Decisões principais**

- **Interface `PaymentGateway`:** a UI não conhece a Pagsmile. Trocar mock por SDK é trocar o que `createGateway` devolve.
- **Valores em centavos inteiros:** evita erros de ponto flutuante. A formatação em reais só acontece na exibição.
- **Funções puras para carrinho e CPF:** são testadas sem renderizar nada.
- **`AbortSignal`:** o botão "Cancelar pagamento" interrompe o fluxo. Cada tentativa tem seu próprio controlador, então o resultado atrasado de uma tentativa cancelada não afeta a seguinte. O SDK da Pagsmile não aceita cancelamento, então nesse caso o app só para de esperar por ele. Cancelar na tela **não** garante que nada foi enviado ao gateway.
- **Export estático (`output: "export"`):** deixa o projeto hospedável em qualquer lugar estático. Esse modo sozinho não bloqueia código de servidor, por isso existe o `check:static`.

## Validação, estados e acessibilidade

- Formulário com **React Hook Form + Zod**: nome e sobrenome, e-mail e CPF (validação dos dígitos verificadores, com máscara enquanto digita). O CPF validado só confere o formato, não consulta a Receita.
- Estados visíveis na interface: carregando, pagamento iniciado, sucesso, cancelamento e falha, com mensagens em português.
- Campos com `label`, erros anunciados com `role="alert"` e `aria-describedby`, `aria-invalid` nos campos inválidos, botões com nome acessível e foco visível.
- Layout responsivo (uma coluna no celular, duas no desktop).

## Segurança no cliente

- Apenas chaves públicas no código e nas variáveis `NEXT_PUBLIC_*`.
- Os dados do cartão ficam em inputs não controlados lidos pelo SDK: não passam por estado do React, não são salvos e não são registrados em log.
- O CPF é enviado ao SDK somente com dígitos. Nada é persistido no navegador.
- `.env*` está no `.gitignore` (exceto `.env.example`).

## Testes

`npm test` roda 55 testes em 9 arquivos:

- Regras puras: carrinho, CPF, esquema de validação, máquina de estados.
- Gateways: mock (sucesso, falha, cancelamento) e adaptador Pagsmile com um SDK falso (parâmetros de inicialização, sucesso, erro, status recusado, cancelamento no meio, cancelamento antes de começar).
- Fluxo da tela: carrinho vazio, validação, máscara do CPF, sucesso, falha com nova tentativa, cancelamento e modo Pagsmile.

Antes de cada commit: `npm run typecheck && npm run lint && npm test && npm run build`.

## Capturas de tela

| Estado                                     | Imagem                                        |
| ------------------------------------------ | --------------------------------------------- |
| Tela inicial                               | ![Tela inicial](docs/01-inicio.png)           |
| Validação                                  | ![Erros de validação](docs/02-validacao.png)  |
| Pedido simulado concluído                  | ![Sucesso no mock](docs/03-sucesso-mock.png)  |
| Falha do sandbox com credenciais fictícias | ![Falha Pagsmile](docs/04-falha-pagsmile.png) |
| Celular                                    | ![Layout no celular](docs/05-mobile.png)      |

## Limitações conhecidas

- O pagamento real com a Pagsmile não foi exercitado (ver seção de status).
- Não existe confirmação de pagamento: ela exigiria o `/trade/query` no servidor.
- Só cartão de crédito. O SDK de navegador da Pagsmile para o Brasil não cobre Pix.
- Catálogo e carrinho vivem só na memória da página, e recarregar esvazia o carrinho.

## Uso de inteligência artificial

Este projeto foi desenvolvido com apoio do **Claude (Anthropic)**, usado como professor e par de programação: gerou o código passo a passo com explicações, que eu reproduzi e executei etapa por etapa, junto com testes, e ajudou a pesquisar a documentação da Pagsmile. O histórico de commits mostra a ordem de construção.

A IA ajudou em:

- implementação do SDK da Pagsmile;
- criação do adaptador e dos mocks;
- testes automatizados;
- depuração e reprodução de erros;
- discussão e tomada de decisões de arquitetura, que foram aprovadas por mim.

No redesign da interface e em correções pontuais, a IA aplicou as alterações diretamente no código e revisadas por mim.

## Commits

O histórico usa Conventional Commits (`feat`, `fix`, `docs`, `chore`), em passos pequenos.
