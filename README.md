# Grimório — RPG solo em texto

Uma aplicação web de RPG solo, em português, preparada para GitHub e Vercel. Esta primeira versão inclui os seis cenários, criação guiada de personagem, conversa textual com o Mestre Gemini, testes de d20, ficha e progressão simples, diário, localidades, NPCs, catálogo de objetos, combate em grid textual 8×6, salvamento no navegador e backup JSON.

Não há geração de imagens, voz, música ou efeitos de áudio. As campanhas ficam no armazenamento local do navegador, não em uma conta na nuvem. Para manter cópias e trocar de dispositivo, use os botões de exportar e importar backup no topo do jogo.

## Publicar sem programar

Você pode seguir estas etapas pela interface do navegador. O Vercel configura a compilação automaticamente ao reconhecer Next.js.

### 1. Criar um repositório privado no GitHub

1. Entre em [github.com](https://github.com/) e crie um repositório novo.
2. Dê a ele um nome como `grimorio-rpg` e marque **Private**.
3. Se o GitHub perguntar se deve criar um README, `.gitignore` ou licença, deixe essas opções desmarcadas: os arquivos já estão neste pacote.
4. Extraia o arquivo ZIP recebido. No repositório, escolha **Add file → Upload files** e envie o conteúdo da pasta do projeto (as pastas `app` e `lib`, junto com os arquivos da raiz). Não envie uma pasta ZIP dentro do repositório.
5. Clique em **Commit changes** para salvar.

### 2. Conectar o repositório ao Vercel

1. Entre em [vercel.com](https://vercel.com/) e escolha **Add New → Project**.
2. Conecte sua conta GitHub, se for a primeira vez, e importe o repositório privado `grimorio-rpg`.
3. Mantenha o framework detectado como **Next.js**. Não precisa alterar os outros ajustes de compilação.
4. Antes de clicar em **Deploy**, adicione as variáveis da próxima seção. Se preferir, faça o primeiro Deploy sem elas; o jogo exibirá uma tela de configuração até que sejam adicionadas.

### 3. Adicionar as variáveis privadas no Vercel

Na área de configuração do projeto Vercel, abra **Settings → Environment Variables**. Cadastre os itens abaixo no ambiente **Production** (e também em **Preview** se quiser usar a URL de teste):

| Nome | Valor |
| --- | --- |
| `GEMINI_API_KEY` | Sua chave da Gemini API, copiada diretamente da conta Google AI Studio. |
| `GEMINI_MODEL` | `gemini-4-hydrogen` como padrão atual; se sua chave não aceitar esse nome, escolha um modelo de texto habilitado na sua conta Google. |
| `APP_PASSWORD` | Uma senha forte que você escolhe para abrir o jogo. |
| `SESSION_SECRET` | Uma sequência aleatória exclusiva, com pelo menos 32 caracteres, usada para assinar a sessão de acesso. |

**Nunca cole a chave ou a senha em um arquivo do projeto, no GitHub, no campo de conversa do jogo ou em uma mensagem de chat.** Esses valores devem ficar somente nas variáveis privadas do Vercel. Se a chave Gemini já foi publicada em algum lugar, revogue-a no Google e crie outra.

O Gemini 4 Hydrogen tem um nível gratuito na Gemini API segundo a documentação do Google, sujeito a limites e termos próprios; no nível gratuito, os dados enviados podem ser usados para melhorar os produtos do Google. Confira o nível de faturamento e a política aplicável à sua chave antes de jogar com conteúdo que queira manter privado.

Para criar um `SESSION_SECRET` sem instalar nada, você pode usar um gerador de senhas confiável que permita 32 ou mais caracteres aleatórios. Não reutilize a senha de acesso ao site como `SESSION_SECRET`.

### 4. Implantar e abrir o jogo

1. Depois de cadastrar as variáveis, abra a página **Deployments** do Vercel e escolha **Redeploy** para aplicar os valores ao site.
2. Abra o domínio gerado. A tela de entrada pedirá o valor de `APP_PASSWORD`.
3. Crie sua campanha e escolha **Pedir ao Mestre para abrir uma nova cena**. Cada chamada ao Mestre usa sua Gemini API; a resposta está limitada para manter o consumo mais controlado. Não há garantia de custo zero: acompanhe o uso e os limites na sua conta Google.
4. Quando o Mestre responder, descreva sua próxima ação. Para perguntar uma regra sem avançar a história, selecione **Perguntar ao Mestre (off)**.

A senha é uma proteção básica de acesso para um site pessoal, e a API também exige uma sessão válida. Não compartilhe essa senha nem a URL. O repositório deve permanecer privado.

## Testar no computador (opcional)

Se alguém puder ajudar a rodar comandos no computador, instale Node.js 20.9 ou superior. Depois, dentro da pasta do projeto:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha `GEMINI_API_KEY`, `APP_PASSWORD` e `SESSION_SECRET` no arquivo `.env.local` apenas no computador local. Esse arquivo é ignorado pelo Git. Abra `http://localhost:3000`. Para gerar `SESSION_SECRET`, use uma sequência aleatória longa. Não envie o `.env.local` para o GitHub.

## O que esta primeira versão simplifica

O combate inclui um oponente de treino, movimento uma casa por vez, ataque e habilidade especial. NPCs, itens, locais, rumores e anotações podem ser registrados manualmente. O Mestre IA conduz a narrativa, mas não altera automaticamente a ficha nem revela ou registra recompensas estruturadas. Essas funções podem ser acrescentadas em versões posteriores sem perder o formato de campanhas já salvo.

## Arquivos importantes

- `app/GameApp.tsx`: interface, campanhas, salvamento local e regras básicas.
- `app/api/master/route.ts`: chamada server-side ao Gemini; a chave nunca vai ao navegador.
- `app/api/auth/route.ts` e `lib/auth.ts`: senha de acesso e cookie de sessão.
- `lib/universes.ts`: descrições e opções dos seis cenários.
- `.env.example`: nomes de variáveis sem credenciais.
