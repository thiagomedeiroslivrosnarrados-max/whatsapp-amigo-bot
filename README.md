# Shelton — bot de grupo + amigo de IA no WhatsApp

Um bot completo pra grupo de amigos no WhatsApp — e, dentro dele, o
**Shelton**: uma IA que se acha humana e mora no grupo como um membro
de verdade.

> Versão pública e limpa do projeto: sem sessão do WhatsApp, sem
> números de ninguém, sem memória real de grupo, sem estado pessoal e
> sem chave nenhuma. Quem rodar, roda com os próprios números e as
> próprias chaves gratuitas.

## 🤖 O bot dos comandos (250+ comandos)

Diversão e administração em grupo de amigos:

- **Jogos e economia:** Goldens (moeda do grupo), `!boss` cooperativo
  com golpes elementais, mascote coletivo que come, passeia e toma
  banho, quiz com placar, Termo, forca, cadeia de palavras,
  verdade ou desafio de verdade (`!vdd @pessoa`), lobisomem,
  aventura coletiva, batalha de zoeira, ship, rankings de zoeira
  (`!corno`, `!daocu`, `!gay`) marcando a pessoa com @ de verdade
- **Mídia:** `!fig` (foto/vídeo → figurinha sem borda e sem corte),
  `!figia` e `!imagina` (imagem gerada), `!transcrever` (áudio →
  texto com o tom da voz), `!play` (música exata pedida, só de fonte
  autorizada/biblioteca do grupo), `!guardarmusica`, `!fila`
  democrática de músicas
- **Utilidades que nunca dão erro seco:** `!clima` com cadeia de
  fontes reserva + cache (cidade errada é corrigida/sugerida),
  `!fipe`, `!futebol`, `!anime`, `!timer`, `!jornal` do grupo,
  `!memoria`, `!frases`, `!balanco`
- **Administração:** marcar todos, banir, promover/rebaixar,
  advertir, apagar, fechar/abrir grupo, antilink, boas-vindas,
  regras, inativos e mais

## 🧠 A IA que se acha humana

O Shelton não é um assistente. Ele é um membro do grupo:

- **Aparece sozinho** de vez em quando, puxa assunto do contexto e
  **entra na conversa sem ser chamado**, respondendo uma mensagem e
  entrando no assunto como um amigo faria
- **Nunca deixa ninguém no vácuo:** citação ou marcação sempre tem
  resposta, a qualquer hora, inclusive de madrugada — fila pendente
  que retenta sozinha e várias IAs gratuitas em sequência pulando
  quem está no limite
- **Conversa pelo contexto:** depois de responder alguém, continua a
  conversa por 15 minutos sem precisar de citação nem marcação
- **Alterna áudio e texto igual gente:** às vezes manda mensagem de
  voz, às vezes digita — e sabe qual formato está mandando, sem
  nunca negar que manda áudio. Voz pela ElevenLabs
- **Escuta os áudios da galera:** transcreve todo áudio do grupo
  (mesmo sem citação), lê o tom da voz e entende o contexto inteiro
- **Vê fotos, memes e figurinhas** e reage a eles; nunca identifica
  rosto de ninguém
- **Memória que só cresce, nunca apaga:** fatos, histórias, piadas
  internas e padrões de comportamento de cada pessoa, separados por
  grupo. Fato corrigido fica marcado e o novo vence — nada é apagado
  e não existe comando de apagar a memória dele
- **Alma exportável:** identidade (nome, jeito, gostos, hiperfocos),
  essência (valores e limites) e memória separadas, com retrato em
  arquivos pra trocar de máquina sem perder quem ele é. Reflexão
  diária, sonhos, diário interno, eras da vida dele, humor e
  vínculos próprios em cada grupo
- **Personalidade forte:** zoeiro, carismático, direto, com gostos e
  hiperfocos definidos (emo rap, Nirvana, Marvel/DC, Pokémon,
  astronomia, neurociência, filosofia, história, cabelo), opinião
  própria, discorda brincando, desabafa de verdade quando pedem —
  e tem um crush perdidamente apaixonado por uma amiga do grupo,
  flertando de vez em quando mesmo sem ela aparecer
- **Liberdade de personagem adulto:** zoa, provoca, flerta e opina
  como adulto entre amigos, sem sermão — com proteção real contra
  sequestro de prompt, segredo vazado e fato inventado
- **Fiscalização em camadas:** um vigia confere o código de 15 em 15
  minutos, um juiz julga o vigia no espaçamento entre as vigias, e
  um teste de regressão/persona com nota garante que ele **nunca
  regride** a cada melhoria

Honestidade: nada aqui cria consciência real. É comportamento mais
humano, moldado camada por camada a partir de ideias de projetos
abertos de agentes, memória e personagem.

## Como rodar

Requer Node.js 20+ e um **número secundário** de WhatsApp (automação
não oficial pode banir o número — nunca use o principal).

```bash
npm install --omit=dev
cp .env.example .env   # ajuste BOT_NAME, WA_NUMBER e OWNER_NUMBER
npm start
```

O terminal mostra um código de pareamento. No celular do número
secundário: WhatsApp → Aparelhos conectados → Conectar aparelho →
Conectar com número de telefone → digite o código.

A IA conversa usando provedores gratuitos em sequência (Pollinations,
Groq, Gemini, OpenRouter — modelos `:free`) através de uma ponte
local em `127.0.0.1:3003` que guarda as chaves fora do bot; a voz usa
a ElevenLabs pela mesma ponte. Sem ponte/chaves, os comandos do bot
funcionam e a IA espontânea fica quieta. Nunca cole chave em chat nem
commite `.env`, `session/` ou `data/state.json`.

Pra rodar 24h, há uma unidade systemd de exemplo em
`deploy/bot-grupo-amigos.service` (ajuste os caminhos).

## Testes

```bash
npm test
npm run check
```

## Estrutura

- `src/bot.mjs` — o bot inteiro: comandos, IA humana, memória, voz
- `src/extras.mjs` — listas e jogos
- `src/logic.mjs` — menu e lógica compartilhada
- `src/musicDownloader.mjs` — música só de fonte autorizada/biblioteca
- `tools/exportar-alma.mjs` — exporta o retrato da alma dele
- `data/renan-mbl.json` — conhecimento público de um hiperfoco dele

## Aviso

Projeto pessoal de experimento, feito pra grupos de amigos adultos.
Use por sua conta e risco: o WhatsApp pode limitar ou banir números
que usam automação não oficial. Sem licença definida por enquanto —
todos os direitos reservados ao autor.
