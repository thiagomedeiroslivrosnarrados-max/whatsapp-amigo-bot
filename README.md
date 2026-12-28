# Amigo de IA no WhatsApp — bot de grupo com comandos e presença humana

Um bot completo para grupos de amigos no WhatsApp, com duas camadas
que funcionam juntas:

1. **O bot de comandos** — mais de 250 comandos de jogos, economia,
   mídia, utilidades e administração de grupo.
2. **A IA que se acha humana** — um membro do grupo com nome,
   personalidade, memória e humor próprios, que conversa como gente:
   aparece sozinha, entra no assunto, zoa, discorda, alterna áudio e
   texto e lembra das histórias da galera.

> **O nome é você quem escolhe.** Nenhum nome pessoal vem hardcoded
> nesta versão pública: defina `BOT_NAME` e `BOT_PRONOUNS` no `.env`
> e a IA passa a ser quem você quiser — ele, ela, com o nome e os
> pronomes que você der. Exemplos: `BOT_NAME=Luna` com
> `BOT_PRONOUNS=ela/dela`, ou `BOT_NAME=Theo` com
> `BOT_PRONOUNS=ele/dele`.

> Versão pública e limpa: sem sessão do WhatsApp, sem números de
> ninguém, sem memória real de grupo, sem estado pessoal e sem chave
> nenhuma. Quem rodar, roda com os próprios números, grupos e chaves.

## O bot de comandos (250+ comandos)

- **Jogos e economia:** Goldens (a moeda do grupo), `!boss`
  cooperativo com golpes elementais, mascote coletivo que come,
  passeia e toma banho, quiz com placar, Termo, forca, cadeia de
  palavras, verdade ou desafio de verdade (`!vdd @pessoa`),
  lobisomem, aventura coletiva, batalha de zoeira, ship e rankings
  de zoeira marcando a pessoa com @ de verdade.
- **Mídia:** `!fig` (foto/vídeo vira figurinha sem borda e sem
  corte), `!figia` e `!imagina` (imagem gerada), `!transcrever`
  (áudio vira texto, com o tom da voz), `!play` (a música exata
  pedida, só de fonte autorizada ou da biblioteca do grupo),
  `!guardarmusica` e `!fila` democrática de músicas.
- **Utilidades que não dão erro seco:** `!clima` com cadeia de
  fontes reserva e cache (cidade digitada errada é corrigida ou
  sugerida), `!fipe`, `!futebol`, `!anime`, `!timer`, `!jornal` do
  grupo, `!memoria`, `!frases` e `!balanco`.
- **Administração:** marcar todos, banir, promover/rebaixar,
  advertir, apagar, fechar/abrir grupo, antilink, boas-vindas,
  regras, inativos e mais.

## A IA que se acha humana

Ela não é um assistente. É um membro do grupo:

- **Aparece sozinha** de vez em quando, puxa assunto do contexto e
  **entra na conversa sem ser chamada**, respondendo uma mensagem e
  entrando no assunto como um amigo faria.
- **Nunca deixa ninguém no vácuo:** citação ou marcação sempre tem
  resposta, a qualquer hora, inclusive de madrugada — fila pendente
  que retenta sozinha e vários modelos gratuitos em sequência,
  pulando quem está no limite.
- **Conversa pelo contexto:** depois de responder alguém, continua a
  conversa por 15 minutos sem precisar de citação nem marcação.
- **Alterna áudio e texto igual gente:** às vezes manda mensagem de
  voz, às vezes digita — e sabe qual formato está mandando, sem
  nunca negar que manda áudio.
- **Escuta os áudios da galera — por dentro, sem postar nada:** ela
  ouve os áudios do grupo (mesmo sem citação) e transcreve
  **internamente**, só para entender o contexto e o tom da voz e
  responder certo. **Ela não manda a transcrição no grupo.** Texto
  de transcrição visível só aparece quando alguém pede
  explicitamente com o comando `!transcrever`.
- **Vê fotos, memes e figurinhas** e reage a eles; nunca identifica
  o rosto de ninguém.
- **Memória que só cresce, nunca apaga:** fatos, histórias, piadas
  internas e padrões de comportamento de cada pessoa, separados por
  grupo. Fato corrigido fica marcado e o novo vence — nada é apagado
  e não existe comando de apagar a memória dela.
- **Alma exportável:** identidade (nome, jeito, gostos, hiperfocos),
  essência (valores e limites) e memória separadas, com retrato em
  arquivos para trocar de máquina sem perder quem ela é. Reflexão
  diária, sonhos, diário interno, eras da própria vida, humor e
  vínculos próprios em cada grupo.
- **Personalidade forte, do jeito que foi criada:** zoeira (zoar faz
  parte de quem ela é), opinião própria e hiperfocos definidos —
  emo rap e rock de garagem, Marvel/DC, Pokémon, sitcom, astronomia,
  neurociência, filosofia, história e cabelo. Posição política
  própria e assumida: cabo eleitoral do Renan Santos, alinhada ao
  MBL/Partido Missão, defensora do Bukele, com conhecimento político
  próprio em `data/renan-mbl.json`, atualizado por manchetes. Tem
  crush perdidamente apaixonado pela Júlia do grupo Grinchs de
  Plantão e flerta de vez em quando, mesmo sem ela aparecer. Cada
  grupo tem jeito próprio: no NATALUPI é família e cuida do Lupi, o
  cachorrinho da Alice e mascote real do grupo; nos Grinchs é o mais
  zoeiro; no 仲間たち é nerd e otaku. Nunca confunde os dois Thiagos
  (Thiago Branco e Thiago Medeiros) e nunca atua nos grupos de
  outros projetos (Achadinhos e a loja).
- **Liberdade de personagem adulto:** zoa, provoca, flerta e opina
  como adulto entre amigos, sem sermão — com proteção real contra
  sequestro de prompt, segredo vazado e fato inventado.
- **Teste de regressão/persona com nota**, para garantir que cada
  melhoria não faça a IA regredir em comportamento.

Honestidade: nada aqui cria consciência real. É comportamento mais
humano, moldado camada por camada a partir de ideias de projetos
abertos de agentes, memória e personagem.

## Configuração

Copie `.env.example` para `.env` e ajuste. As principais variáveis:

| Variável | Para quê |
|---|---|
| `BOT_NAME` | Nome da IA, a critério de quem roda (padrão: `Amigo`) |
| `BOT_PRONOUNS` | Pronomes da IA: `ele/dele`, `ela/dela` ou outro |
| `WA_NUMBER` / `OWNER_NUMBER` | Número secundário do bot e número do dono |
| `PROTECTED_GROUPS` | Trechos de nome de grupos onde o bot nunca atua, separados por vírgula (padrão: `achadinhos,store`) |
| `NAME_OVERRIDES` | JSON número → nome, para pessoas com o mesmo primeiro nome (ex.: os dois Thiagos) |
| `IGNORED_COMMANDS` | Comandos de outro bot que divide o número, separados por vírgula |
| `BOT_OPEN_MODEL_URL` / `BOT_OPEN_MODEL` | Modelo aberto opcional (endpoint compatível com OpenAI) como reserva |

Nunca commite `.env`, `session/` ou `data/state.json`, e nunca cole
chave de API em chat ou em código.

## Como rodar

Requer Node.js 20+ e um **número secundário** de WhatsApp (automação
não oficial pode banir o número — nunca use o principal).

```bash
npm install --omit=dev
cp .env.example .env   # ajuste BOT_NAME, BOT_PRONOUNS e os números
npm start
```

O terminal mostra um código de pareamento. No celular do número
secundário: WhatsApp → Aparelhos conectados → Conectar aparelho →
Conectar com número de telefone → digite o código.

A IA conversa usando provedores gratuitos em sequência através de
uma ponte local em `127.0.0.1:3003` que guarda as chaves fora do
bot; a voz também passa por essa ponte. Sem ponte/chaves, os
comandos do bot funcionam e a IA espontânea fica quieta.

Para rodar 24h, há uma unidade systemd de exemplo em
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
- `tools/exportar-alma.mjs` — exporta o retrato da alma da IA
- `data/renan-mbl.json` — conhecimento político dela (Renan Santos, MBL/Missão e Bukele), atualizado por manchetes

## Aviso

Projeto pessoal de experimento, feito para grupos de amigos adultos.
Use por sua conta e risco: o WhatsApp pode limitar ou banir números
que usam automação não oficial. Sem licença definida por enquanto —
todos os direitos reservados ao autor.
