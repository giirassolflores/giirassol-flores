# Giirassol Flores

Catálogo de flores e presentes artesanais feitos à mão, com painel administrativo.

- Loja: https://giirassolflores.github.io/giirassol-flores/
- `index.html`: catálogo, carrinho, cupons e encomendas pelo WhatsApp.
- `admin.html`: gestão de produtos, encomendas, pagamentos, estoque e aparência.
- `prices.html`: tabela de preços.
- `acompanhar.html`: acompanhamento por código.
- `links.html`: página de links.

## Organização dos arquivos

As páginas HTML contêm a estrutura e os atributos dos elementos; os estilos principais estão em `css/` e os scripts clássicos em `js/`. Os scripts mantêm a ordem de execução original, inclusive os módulos de cores, navegação e aparência do painel administrativo. Regras de estilo com atributos inline foram preservadas para evitar mudanças de layout. A versão do cliente Supabase foi padronizada.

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
node --test tests/*.test.cjs
```

Os testes verificam os caminhos dos estilos e scripts, a sintaxe JavaScript e o cálculo do carrinho usando o próprio código de `js/catalogo.js`. Antes de publicar mudanças, revise também o fluxo de compra, a responsividade e o painel em ambiente separado.

## Banco de dados

Os arquivos em `supabase/migrations/` documentam as migrações de preços, estoque e cupons já aplicadas no projeto em produção. Não são um esquema inicial completo: existem migrações históricas no Supabase anteriores a esse conjunto. Não reaplicar sobre produção sem verificar o histórico. Nunca publicar credenciais de administração.

## Validação de mudanças e proteção dos dados

- O workflow `database-regression.yml` usa PostgreSQL 16 descartável com esquema mínimo e dados fictícios. Aplica as migrações reais de preço/estoque/cupons e verifica o ciclo de reservas, falha atômica, preços adulterados, promoções e privacidade. Nunca usa credenciais ou pedidos de produção.
- O workflow `regression.yml` verifica código e navegação simulada em 320, 390, 768 e 1440 px. A validação não substitui a conferência no site publicado.
- Antes de publicar: rever a PR, verificar todos os testes, confirmar que a versão atual está registrada no Git e conferir o carregamento após publicação. Não criar pedidos fictícios em produção.
- Antes de alterar o banco: verificar políticas RLS, plano e cópia recuperável; testar mudanças isoladamente, revisar a migração e verificar novamente as contagens e os diagnósticos. Serviços pagos exigem autorização da proprietária.
- Acesso administrativo real e verificações de configuração de Auth requerem uma sessão autorizada da proprietária. Nunca pedir a senha no chat.
