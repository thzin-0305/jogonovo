# Para Neonio, com amor. ♡

## Abrir no computador ou celular
Descompacte o ZIP inteiro e abra `index.html` em um navegador. Não é necessário instalar nada, criar conta, ou configurar banco de dados. As fotos e fontes já estão incorporadas ao HTML. A pasta `imagens/` contém cópias originais para edição futura.

## GitHub Pages
1. Crie um repositório do GitHub.
2. Envie os **conteúdos** desta pasta (incluindo as subpastas `imagens/` e `fontes/`) para a raiz do repositório.
3. Abra Settings → Pages. Em Build and deployment, selecione Deploy from a branch, escolha main e / (root). Salve.
4. Use o endereço de publicação mostrado em Pages.

**Privacidade:** o site contém fotografias pessoais e informações de menores de idade. Um GitHub Pages público pode tornar os arquivos e informações acessíveis a qualquer pessoa, mesmo que o link seja enviado apenas a Neonio. Antes de publicar, combinem quais informações e fotos podem aparecer. Considere entregar o ZIP diretamente ou usar uma hospedagem realmente privada. O quiz não é uma proteção de acesso.

## Ajustar fuso horário
Em `config.js`, o fuso padrão é `America/Sao_Paulo`. Para Mato Grosso do Sul, se o horário informado for o horário local de lá, troque para `America/Campo_Grande`. O contador usa a data/hora local configurada e o relógio atual, sem depender de quando a página foi aberta.

## Fontes
Playfair Display, Poppins e Caveat são distribuídas localmente, com licenças em `fontes/`. Dancing Script é solicitada ao Google Fonts quando há conexão; em modo offline, a fonte manuscrita local Caveat é usada automaticamente.

## Arquivos
- index.html — álbum completo, com imagens, CSS e JavaScript incorporados
- style.css — estética de scrapbook, responsividade e animações
- script.js — quiz, contador e interações
- config.js — data e fuso horário
- imagens/ — duas fotografias originais e ícone do site
- fontes/ — fontes locais e licenças
