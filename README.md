# Giirassol Flores

Catálogo de flores e presentes artesanais feitos à mão, com painel administrativo.

- Loja: https://giirassolflores.github.io/giirassol-flores/
- `index.html`: catálogo, carrinho, cupons e encomendas pelo WhatsApp.
- `admin.html`: gestão de produtos, encomendas, pagamentos, estoque e aparência.
- `prices.html`: tabela de preços.
- `acompanhar.html`: acompanhamento por código.
- `links.html`: página de links.

## Regras comerciais (20/12/2026)

- Primeira flor R$ 50,00; demais flores R$ 25,00 cada.
- Acréscimo R$ 10,00 por flor especial, em qualquer composição.
- A tabela `bouquet_price_rules` no Supabase é a referência dos valores. O carrinho tem valores locais de contingência e o servidor rejeita divergências.
- Produtos de preço individual usam o preço cadastrado (ou promoção ativa).
- Uma solicitação recebida não reserva estoque. Alterar para Em produção, Pronto ou Entregue confirma e reserva as unidades limitadas. Cancelar ou retornar para Recebido devolve as unidades reservadas, caso o produto continue com controle de estoque. Produtos sem estoque definido continuam sob encomenda.
- Cupons são validados pelo servidor; números pessoais não são retornados pela consulta pública.
- Pedidos anteriores à migração de estoque não são recalculados nem recebem reserva retroativa.

## Testes

Com Node.js 18+ instalado, execute:

```sh
node --test tests/pricing.test.cjs
```

O teste verifica o cálculo do carrinho usando o próprio código de `index.html`. Antes de publicar mudanças, revise também o fluxo de compra, a responsividade e o painel em ambiente separado.

## Banco de dados

Os arquivos em `supabase/migrations/` documentam as migrações de preços, estoque e cupons já aplicadas no projeto em produção. Não são um esquema inicial completo: existem migrações históricas no Supabase anteriores a esse conjunto. Não reaplicar sobre produção sem verificar o histórico. Nunca publicar credenciais de administração.
