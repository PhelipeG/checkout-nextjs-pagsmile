# Minha Loja — Checkout front-end com Pagsmile (sandbox)

**Acesse online:** https://checkout-nextjs-pagsmile.vercel.app/

Mini e-commerce **100% front-end** feito para o desafio técnico _Front-end Júnior_ da Juntos Se Faz: catálogo com imagens, carrinho, formulário com validação, endereço de entrega com busca de CEP e fluxo de pagamento com o gateway **Pagsmile** em ambiente de testes.

- **Stack:** Next.js 16 (export estático), React 19, TypeScript, Tailwind CSS 4, React Hook Form + Zod, Vitest + Testing Library.
- **Bibliotecas de apoio:** Zustand (estado do carrinho e do checkout), ESLint com `eslint-plugin-import` (regras de importação e fronteiras entre camadas), Prettier (formatação), Husky (checa formatação, lint e testes antes de cada commit), Sonner (avisos na tela) e Lucide (ícones).
- **Sem back-end:** não existe API, servidor nem Server Action neste projeto, como o enunciado pede. Um script (`npm run check:static`) roda antes do build e falha se encontrar esse tipo de código.

## Status da integração com a Pagsmile (leia primeiro)

Esta seção descreve com exatidão o que foi e o que **não** foi verificado.

**O que foi implementado**

- Adaptador real do **SDK de navegador da Pagsmile** (`src/infrastructure/payment/pagsmile/pagsmile-gateway.ts`): carrega `pagsmile.min.js`, chama `Pagsmile.setPublishableKey` (região `BRA`, `app_id` e `public_key` públicos) e `createOrder`, com os campos do cartão lidos pelo SDK.
- As credenciais vêm de variáveis `NEXT_PUBLIC_*`. Sem elas, o app roda em **modo demonstração** (mock identificado na tela e por um selo na barra superior).

**O que depende de servidor e está simulado**

- O SDK exige um `prepay_id`, que só pode ser criado no servidor (`POST /trade/create`, com a chave secreta). Como o enunciado proíbe servidor próprio, esse passo fica atrás da interface `PrepayIdProvider` (`src/infrastructure/payment/pagsmile/prepay.ts`) e hoje usa `MockPrepayIdProvider`, que gera um id falso e se declara como mock.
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

## Catálogo e endereço de entrega

**Catálogo:** oito produtos com foto, descrição e preço, definidos em `src/infrastructure/catalog/products.ts`. As fotos ficam no próprio projeto (`public/products/`), então a página não depende de um site de imagens no ar. Elas são do Unsplash, cuja [licença](https://unsplash.com/license) permite baixar e usar de graça, sem exigir crédito. A licença não trata de marcas, e as que aparecem nas fotos pertencem aos seus donos.

**Endereço de entrega:** CEP, rua, número, complemento (opcional), bairro, cidade e UF.

**Buscar CEP:** ao completar os 8 dígitos, o navegador consulta a API pública [ViaCEP](https://viacep.com.br) e preenche rua, bairro, cidade e UF. O botão **"Buscar CEP"** repete a consulta. Os campos continuam editáveis, e em CEPs que não informam rua ou bairro a pessoa completa à mão. Ao trocar de CEP, o endereço preenchido antes é apagado.

## Arquitetura

O código segue uma versão enxuta da arquitetura limpa: as regras ficam no centro e não conhecem React, Pagsmile nem ViaCEP.

```
src/
├─ domain/            regras puras e contratos, sem nenhuma biblioteca
│  ├─ cart, cpf, address, money, digits, product
│  ├─ order           monta o pedido (total e dados sem máscara)
│  └─ payment         contrato PaymentGateway
├─ application/       estado e ações da tela
│  ├─ cart/           store do carrinho e ações com avisos
│  ├─ address/        busca de endereço por CEP
│  └─ checkout/       máquina de estados, validação do formulário e pagamento
├─ infrastructure/    o que vem de fora
│  ├─ catalog/        catálogo fixo
│  ├─ address/        consulta ao ViaCEP
│  └─ payment/        mock, adaptador da Pagsmile e a escolha entre eles
├─ components/        interface: catalog, cart, checkout, layout e ui (peças comuns)
└─ app/               página (export estático); storefront.tsx liga as camadas
```

| Camada           | Pode importar de              |
| ---------------- | ----------------------------- |
| `domain`         | nada de fora da própria pasta |
| `application`    | `domain`                      |
| `infrastructure` | `domain`                      |
| `components`     | `domain` e `application`      |
| `app`            | todas (é onde tudo é ligado)  |

O ESLint verifica essa tabela, então um import que fura uma fronteira falha no `npm run lint` e no commit.

**Simplificação consciente:** `application` usa React, Zustand, Zod e Sonner. Em um projeto deste tamanho, isolar também essas bibliotecas criaria arquivos sem ganho prático.

**Fluxo de estados:** `idle → loading → started → success | cancelled | failed`. Transições inválidas são ignoradas, então um clique duplo em "Pagar" não inicia dois pagamentos. Depois de falha ou cancelamento, é possível tentar de novo.

**Decisões principais**

- **Interface `PaymentGateway`:** os componentes não importam nada da Pagsmile nem do mock. O gateway informa do que precisa (campos de cartão, seletor de cenário) e a tela se adapta. Trocar mock por SDK é trocar o que `createGateway` devolve.
- **Busca de CEP como contrato (`AddressLookup`):** trocar o ViaCEP por outro serviço muda só a infraestrutura.
- **Valores em centavos inteiros:** evita erros de ponto flutuante. A formatação em reais só acontece na exibição.
- **Funções puras no domínio:** carrinho, CPF, CEP e pedido são testados sem renderizar nada.
- **`AbortSignal`:** o botão "Cancelar pagamento" interrompe o fluxo. Cada tentativa tem seu próprio controlador, então o resultado atrasado de uma tentativa cancelada não afeta a seguinte. O SDK da Pagsmile não aceita cancelamento, então nesse caso o app só para de esperar por ele. Cancelar na tela **não** garante que nada foi enviado ao gateway.
- **Export estático (`output: "export"`):** deixa o projeto hospedável em qualquer lugar estático. Esse modo sozinho não bloqueia código de servidor, por isso existe o `check:static`.

## Validação, estados e acessibilidade

- Formulário com **React Hook Form + Zod**: nome e sobrenome, e-mail e CPF (validação dos dígitos verificadores, com máscara enquanto digita). O CPF validado só confere o formato, não consulta a Receita.
- Estados visíveis na interface: carregando, pagamento iniciado, sucesso, cancelamento e falha, com mensagens em português.
- Endereço obrigatório, exceto o complemento.
- Campos com `label`, erros anunciados com `role="alert"` e `aria-describedby`, `aria-invalid` nos campos inválidos, botões com nome acessível e foco visível.
- Layout responsivo: no celular é uma coluna, com atalho para o carrinho na barra superior. No desktop, o checkout fica ao lado dos produtos (até 3 colunas).

## Segurança e privacidade

- Apenas chaves públicas no código e nas variáveis `NEXT_PUBLIC_*`.
- Os dados do cartão ficam em inputs não controlados lidos pelo SDK: não passam por estado do React, não são salvos e não são registrados em log.
- O CPF é enviado ao SDK somente com dígitos. Nada é persistido no navegador.
- `.env*` está no `.gitignore` (exceto `.env.example`).

**Dados que saem do navegador para terceiros**

- **ViaCEP:** o CEP digitado é enviado a `viacep.com.br` assim que tem 8 dígitos (ou ao clicar em "Buscar CEP"). Nome, e-mail, CPF e o restante do endereço não vão nessa consulta.
- **Pagsmile** (só com credenciais configuradas): o SDK é carregado de `res.pagsmile.com` ao pagar, lê os dados do cartão e recebe o e-mail e o CPF. O endereço de entrega não é enviado.

**Se a consulta do CEP falhar** (sem rede, erro do ViaCEP ou mais de 8 segundos sem resposta), a tela avisa e a pessoa pode tentar de novo ou preencher o endereço à mão. Um CEP inexistente também gera aviso. Nos dois casos o pagamento não fica bloqueado.

## Testes

`npm test` roda 58 testes em 12 arquivos:

- Regras e funções: carrinho, CPF, montagem do pedido, formatação de valores, esquema de validação, máquina de estados e consulta de CEP (com `fetch` simulado, sem rede).
- Gateways: mock (sucesso, falha, cancelamento) e adaptador Pagsmile com um SDK falso (parâmetros de inicialização, sucesso, erro, status recusado, cancelamento no meio, cancelamento antes de começar).
- Fluxo da tela: carrinho vazio, validação, máscara do CPF, sucesso, falha com nova tentativa, cancelamento, modo Pagsmile, endereço preenchido pelo CEP, CEP inexistente e falha na consulta.
- Página: título da loja e selo de modo demonstração.

Antes de cada commit: `npm run typecheck && npm run lint && npm test && npm run build`.

## Capturas de tela

| Estado                                     | Imagem                                                             |
| ------------------------------------------ | ------------------------------------------------------------------ |
| Tela inicial                               | ![Tela inicial](docs/01-inicio.png)                                |
| Validação                                  | ![Erros de validação](docs/02-validacao.png)                       |
| Pedido simulado concluído                  | ![Sucesso no mock](docs/03-sucesso-mock.png)                       |
| Falha do sandbox com credenciais fictícias | ![Falha Pagsmile](docs/04-falha-pagsmile.png)                      |
| Celular                                    | <img src="docs/05-mobile.png" alt="Layout no celular" width="300"> |

## Limitações conhecidas

- O pagamento real com a Pagsmile não foi exercitado (ver seção de status).
- Não existe confirmação de pagamento: ela exigiria o `/trade/query` no servidor.
- Só cartão de crédito. O SDK de navegador da Pagsmile para o Brasil não cobre Pix.
- Catálogo e carrinho vivem só na memória da página, e recarregar esvazia o carrinho.

## Uso de inteligência artificial

**Ferramenta:** Claude (Anthropic), em conversas de chat, como professor e par de programação.

**Etapas em que foi usado:** pesquisa da documentação do desafio e da Pagsmile; definição da arquitetura; escrita assistida do código, etapa por etapa, com explicações; testes; depuração; primeira versão do README.

**O que teve ajuda de IA e por quê**

- Contrato `PaymentGateway`, máquina de estados e gateway mock: para chegar a uma arquitetura em que a UI não depende do gateway.
- Adaptador do SDK da Pagsmile: a documentação é fragmentada (o `prepay_id` só aparece em outra seção, no fluxo de servidor), e a IA ajudou a ler e cruzar as páginas.
- Validação de CPF, carrinho em centavos e testes automatizados.

**O que fiz por conta própria:** [descreva: ex.: redesenho da interface, imagens e catálogo, formulário de endereço com ViaCEP, configuração de lint/Prettier/Husky, deploy].

**Como revisei, validei e testei**

- Reproduzi o código à mão a cada etapa e li as explicações antes de seguir.
- Antes de cada commit: `typecheck`, `lint`, testes e `build` (o build também roda `check:static`, que barra código de servidor e referências a chave secreta).
- Testes automatizados de regras, gateways e do fluxo da tela.
- Testes manuais no navegador (sucesso, falha, cancelamento, validação) e no celular.
- Testei o SDK real contra o sandbox com credenciais fictícias e confirmei que o erro é tratado na interface.

## Commits

O histórico usa Conventional Commits (`feat`, `fix`, `docs`, `chore`), em passos pequenos.
