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

- Tabela progressiva aprovada em 21/12/2026, de 1 a 50 flores: R$ 50 a R$ 800; acima de 50 flores, orçamento personalizado sem registro automático de pedido.
- Acréscimo R$ 10,00 por flor especial, em qualquer composição.
- A coluna `quantity_prices` da tabela `bouquet_price_rules` no Supabase é a referência dos valores. O carrinho tem valores locais de contingência e o servidor rejeita divergências.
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

## Responsividade — requisito permanente

Toda alteração visual ou funcional deve ser verificada em celular, tablet, notebook e desktop, em retrato e paisagem. Não restringir a correção a um único tamanho de tela. A matriz automatizada usa 320×568, 360×800, 390×844, 430×932, 568×320, 844×390, 600×960, 768×1024, 820×1180, 1024×768, 1280×720, 1440×900 e 1920×1080 pixels CSS no Chromium; Firefox e WebKit repetem seis tamanhos representativos. Os testes usam serviços simulados, verificam as cinco páginas, o menu e as dez seções administrativas, o carrinho e os detalhes do produto. Verificações são executadas em PRs e mudanças em main.

Checklist antes de publicar:

- [ ] Sem rolagem horizontal da página nem controles cortados; carrosséis e tabelas largas podem ter rolagem interna intencional.
- [ ] Navegação, formulários, diálogos, carrinho e confirmação de pedido acessíveis também em telas baixas (paisagem).
- [ ] Garantir texto legível, imagens proporcionais, controles acionáveis por toque e teclado; não desativar zoom.
- [ ] Confirmar aparência em larguras intermediárias e com ampliação do navegador; relatar os tamanhos e navegadores testados.
- [ ] Revisar mudanças intencionais de layout e conferir a versão publicada, sem criar pedidos reais.

A emulação automatizada não equivale à validação em todos os modelos físicos, sistemas operacionais ou navegadores incorporados. Antes de afirmar compatibilidade com um aparelho específico, testar nesse aparelho.

## Exportações e recuperação
O painel exporta as 13 tabelas públicas autorizadas em JSON, com contagem por tabela e versão do formato, ou pedidos/produtos em CSV. As exportações são feitas com a sessão administrativa, paginadas, e não geram arquivo parcial se uma consulta falhar. CSV protege textos que podem ser interpretados como fórmulas. O JSON não é um dump transacional nem permite restaurar diretamente todo o projeto: não contém esquema SQL, Auth, dados privados ou binários do Storage. Não publicar arquivos com dados reais no GitHub. Para recuperação completa, manter dump de esquema e dados com ferramentas oficiais do Supabase, cópia independente do Storage e testar restauração em ambiente isolado. No plano gratuito, manter cópias externas periódicas. Não importar dados sobre produção sem revisão e confirmação.

Para a recuperação de senha, a URL autorizada no Supabase Auth deve ser `https://giirassolflores.github.io/giirassol-flores/admin.html`. Conferir Site URL e lista de Redirect URLs no painel Supabase antes de testar envio de e-mail real. Nunca usar a senha de produção em testes automatizados.

## Agenda e conferência de backup (21/12/2026)
- O calendário é selecionável por dia; os totais diários e as listas de compromissos não ocultam pedidos em datas cheias. A lista de atenção identifica pedidos ativos com prazo vencido ou sem data, sem mudar nenhum status.
- A conferência local do backup JSON verifica versão, data, presença das 13 tabelas, contagens e identificadores únicos. É uma verificação estrutural, não uma restauração de dados ou prova criptográfica de integridade. Não envia arquivos nem escreve no Supabase.
- Para concluir a recuperação de senha, conferir a URL de redirecionamento nas configurações do Auth e fazer um teste real com a proprietária; para Search Console, adicionar e verificar a propriedade do prefixo `https://giirassolflores.github.io/giirassol-flores/` com a conta Google da loja, e enviar `sitemap.xml`.
- Antes de otimizar imagens já cadastradas no Storage, exportar cópias originais, comparar qualidade/tamanho de variantes e trocar referências apenas após aprovação. Nunca sobrescrever as imagens de produção sem cópia recuperável.


### Aparência responsiva

O painel Aparência permite editar computador (a partir de 1440 px), notebook (1024–1439 px), tablet (701–1023 px) e celular (até 700 px). Cada perfil usa a mídia geral por padrão; imagens exclusivas e ocultação são opcionais. O limite de colunas por perfil é 4/4/3/2. A atualização de largura/zoom seleciona o perfil por largura em CSS px. Campanhas ativas com banner próprio têm prioridade sobre o banner do perfil. O editor de cores e as promoções anteriores são mantidos. Use a prévia de rascunho antes de publicar. As preferências e paletas são guardadas no campo JSONB responsive_appearance de store_settings (migração necessária). Nenhuma tabela comercial é modificada. Imagens do rascunho ficam em Storage público com URLs não divulgadas no catálogo; não envie arquivos confidenciais.
