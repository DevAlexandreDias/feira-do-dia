# Feira do Dia

Loja de hortifruti em João Pessoa: **projeto de demonstração da KODEX Technology**. Produtos, preços e pedidos são fictícios; não há cobrança nem entrega.

**Ver a loja:** https://devalexandredias.github.io/feira-do-dia/

## O que tem na versão 2

- Visual novo inspirado na feira: toldo listrado, etiquetas de preço escritas à mão e caixotes de madeira.
- Compra sem cadastro, em 3 etapas: sacola, entrega e pagamento.
- Entrega ou retirada, com escolha de dia e horário.
- CEP com preenchimento automático (ViaCEP) e aviso quando o bairro está fora da área de entrega.
- Pix, cartão na entrega ou dinheiro com troco (simulados).
- Preferência para itens em falta e recado para quem separa o pedido.
- Barra de “faltam R$ X para a entrega grátis”.
- Busca sem acento; categoria, busca e ordenação ficam no endereço (dá para compartilhar e o voltar funciona).
- Conta opcional: histórico de pedidos, mostrar senha, baixar meus dados e excluir conta.
- Acessibilidade: janelas com foco preso e devolvido, título da aba por página, abas com setas do teclado, contraste AA e testes com axe sem violações.

## Rodar no computador

```bash
npm install
npm run dev
```

## Publicação

Cada envio para a branch `main` gera o site e publica no GitHub Pages (`.github/workflows/deploy.yml`).

## Antes de virar uma loja de verdade

Hoje contas, senhas e pedidos ficam só no navegador (`localStorage`). Para vender de verdade é preciso:

- backend (ex.: Supabase) com login real, regras de acesso por usuário e preços e totais calculados no servidor;
- gateway de pagamento (Pix e cartão) com confirmação por webhook;
- política de privacidade completa, CNPJ e endereço da empresa no rodapé, e canal de atendimento (WhatsApp).
