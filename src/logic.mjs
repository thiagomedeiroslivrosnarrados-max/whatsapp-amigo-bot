// Lógica pura do bot (sem WhatsApp), testável offline.

export function parseCommand(text) {
  if (!text || typeof text !== "string") return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith("!") && !trimmed.startsWith(".")) return null;
  const body = trimmed.slice(1).trim();
  if (!body) return null;
  const [rawName, ...rest] = body.split(/\s+/);
  const name = rawName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
  return { name, args: rest, argText: rest.join(" ") };
}

export function isLink(text) {
  if (!text) return false;
  return /(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/|[a-z0-9-]+\.(com|net|org|br|io|gg|me|link|site|online)(\/\S*)?)/i.test(
    text,
  );
}

// Grupos protegidos são configuração de quem roda: PROTECTED_GROUPS
// com trechos de nome separados por vírgula (ex.: "loja,ofertas").
// Sem configuração, nenhum grupo é protegido por padrão.
export function isProtectedGroupName(subject, patterns = process.env.PROTECTED_GROUPS || "") {
  const list = String(patterns || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!list.length) return false;
  const name = String(subject || "").toLowerCase();
  return list.some((p) => name.includes(p));
}

export function parseTimeHHMM(text) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec((text || "").trim());
  if (!m) return null;
  return `${m[1].padStart(2, "0")}:${m[2]}`;
}

export function levelFromXp(xp) {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 10)) + 1;
}

// Ship determinístico por par (mesmo casal = mesmo resultado no dia).
export function shipPercent(a, b, dayKey = "") {
  const key = [a, b].sort().join("|") + "|" + dayKey;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash % 101;
}

export const EIGHT_BALL = [
  "Sim, com certeza.",
  "Provavelmente sim.",
  "Os sinais dizem que sim.",
  "Melhor não te contar agora.",
  "Pergunta de novo mais tarde.",
  "Não conta com isso.",
  "Provavelmente não.",
  "Definitivamente não.",
  "Tá nebuloso, tenta outra vez.",
  "Sim, mas vai dar trabalho.",
];

export const QUIZ = [
  { q: "Qual é a capital do Rio Grande do Norte?", a: ["natal"] },
  { q: "Quantos lados tem um hexágono?", a: ["6", "seis"] },
  { q: "Qual planeta é conhecido como planeta vermelho?", a: ["marte"] },
  { q: "Quem pintou a Mona Lisa?", a: ["leonardo da vinci", "da vinci", "leonardo"] },
  { q: "Qual é o maior oceano do planeta?", a: ["pacifico", "oceano pacifico"] },
  { q: "Quantos minutos tem 2 horas e meia?", a: ["150", "150 minutos"] },
  { q: "Qual animal é conhecido como o melhor amigo do homem?", a: ["cachorro", "cao"] },
  { q: "Em que ano o Brasil foi descoberto pelos portugueses?", a: ["1500"] },
  { q: "Qual é o símbolo químico da água?", a: ["h2o"] },
  { q: "Quantos jogadores de um time entram em campo no futebol?", a: ["11", "onze"] },
  { q: "Qual é a cor que resulta da mistura de azul com amarelo?", a: ["verde"] },
  { q: "Qual é o maior mamífero do mundo?", a: ["baleia azul", "baleia-azul"] },
];

export function normalizeAnswer(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

export function menuText(botName) {
  return [
    `🤖 *${botName}* — menu de comandos`,
    "",
    "*🎨 Figurinhas e mídia*",
    "!fig — responde foto/vídeo e vira figurinha",
    "!figsom — responde vídeo e vira figurinha com som",
    "!figaudio — responde figurinha, depois áudio",
    "!toimg — responde figurinha e vira imagem",
    "!play nome - artista — toca a música completa no grupo 🎵",
    "!video nome — acha o vídeo e manda o link",
    "!voz texto — o bot fala o texto em áudio",
    "!imagina descrição — gera imagem 🎨 · !figia descrição — figurinha IA",
    "!efeito robo|eco|grave|radio texto — voz com efeito 🎙️",
    "!gato / !cachorro — foto aleatória",
    "",
    "*🧠 IA e utilidades*",
    "!ia pergunta — pergunta pra IA",
    "!memoria — o que a IA já aprendeu sobre o grupo",
    "!persona — nota do teste de persona da IA 🧠",
    "!sonho — sonho da noite dele 🌙 · !canone — lei do grupo 📜",
    "!ritual · !datas · !confirmardata nome 🎂",
    "!presente @pessoa flor · !presentes 🎁 · !evento 🎉",
    "!descreve — descreve foto/meme ♿ · !convidado 🎭",
    "!snapshot 📸 · !regressao 🧠",
    "!marcos 🏠 · !meusplanos 🌱 · !cultura 🗣️",
    "!curiosidade 👀 · !vitorias 🏆",
    "!bordao 🗣️ · !simbolos 🌙 · !palpites 🔮",
    "!frases 💬 · !balanco 🎆",
    "!clima cidade — previsão do tempo (Open-Meteo)",
    "!futebol time — info do time ⚽ · !anime nome — info do anime 🍥",
    "!fipe marca modelo ano — valor do carro na FIPE",
    "!traduzir texto — traduz pra português",
    "!dolar / !bitcoin — cotação atual",
    "!calc 15*8+2 — calculadora",
    "!senha — gera senha forte",
    "!qrcode texto — gera QR code",
    "!lembrete 30min texto — o bot avisa no grupo",
    "!hora — hora atual · !ping — vê se tô vivo",
    "",
    "*🎲 Diversão rápida*",
    "!dado — rola um dado · !moeda — cara ou coroa",
    "!pergunta texto — a bola 8 responde",
    "!ship @pessoa @pessoa — combina?",
    "!sorteiomembro — sorteia alguém do grupo",
    "!piada · !frase · !horoscopo signo",
    "!roast @pessoa — zoeira específica da pessoa 🔥",
    "",
    "*🧩 Jogos do grupo*",
    "!boss — raid cooperativa: grupo todo contra o boss (!golpe fogo)",
    "!mascote — cachorro mascote do grupo (!alimentarmascote)",
    "!passear · !banho — passeia e dá banho no mascote",
    "!historia — aventura votada pelo grupo (vota com 1, 2 ou 3)",
    "!bau — baú misterioso (!abrirbau fica com o tesouro)",
    "!forca — jogo da forca com tema (!letra a)",
    "!termo — palavra de 5 letras (!chute palavra)",
    "!adivinha — número de 1 a 100 (!numero 50)",
    "!quiz — pergunta valendo Goldens (placar no !rank)",
    "!cadeia palavra — cadeia de palavras 🔗",
    "!batalhazoeira @a @b — batalha narrada ⚔️",
    "!lobisomem — lobisomem misterioso no grupo 🐺 (!lobisomem entrar)",
    "!aventuragrupo — aventura coletiva com dado e inventário 🗺️",
    "!fila sugerir Nome - Artista — fila democrática 🎵",
    "!negociar assunto — negociação transparente 🤝",
    "!missaodiaria — missão do grupo valendo Goldens 🎯",
    "!emoji / !bandeira / !capital / !matematica (!resposta)",
    "!vdd @pessoa — verdade ou desafio (a pessoa escolhe)",
    "!verdade / !desafio — pergunta ou desafio rápido pra ti",
    "",
    "*🎮 Jogos entre pessoas*",
    "!velha @pessoa [aposta] — jogo da velha (!aceitarvelha / !jogada)",
    "!ppt pedra @pessoa [aposta] — pedra, papel e tesoura",
    "!penalti esquerda [aposta] — cobrança de pênalti",
    "!corrida [aposta] — corrida de pets",
    "",
    "*🪙 Goldens (moeda do grupo)*",
    "!goldens — teu saldo",
    "!minerar — minera Goldens (a cada 30 min)",
    "!daily — Goldens grátis todo dia",
    "!transferir @pessoa 100 — manda Goldens",
    "!roubar @pessoa — tenta roubar Goldens",
    "!loja — picaretas melhores pra minerar",
    "!rankgold — quem tem mais Goldens",
    "",
    "*🎰 Cassino*",
    "!slot 50 — caça-níquel",
    "!roleta 50 vermelho — roleta (cor, par/ímpar ou número)",
    "!blackjack 50 — 21 (!carta / !parar)",
    "!apostar 100 — pode dobrar ou perder",
    "!loteria 50 — prêmio acumulado do grupo",
    "!gacha — carta colecionável (!cartas vê a coleção)",
    "",
    "*💸 Economia*",
    "!bolsa — ações do grupo (!compraracao / !venderacao)",
    "!banco — guardar rende juros, empréstimo também",
    "!imovel — compra imóvel e recebe aluguel",
    "",
    "*⚔️ RPG e progresso*",
    "!aventura — explora e acha tesouro (ou armadilha)",
    "!pescar — pesca peixe valendo Goldens (!vara melhora)",
    "!plantar milho / !colher / !fazenda",
    "!missoes — 3 missões por dia valendo Goldens",
    "!conquistas — tuas medalhas",
    "!nivel — teu nível · !rank — quem mais conversa",
    "!semana — ranking de mensagens da semana",
    "",
    "*⚡ Pokémon (moeda: Pokécoins)*",
    "Pokémon selvagem aparece sozinho no grupo, com foto — fica de olho!",
    "!capturar — joga pokébola (ou !capturar ultra)",
    "!meuspokemon — tua coleção numerada",
    "!pokedex — espécies já pegas",
    "!pokecoins — teu saldo · !mochila — tudo que tu tem",
    "!lojapokemon — bolas melhores (!comprar ultra 2)",
    "!batalha @pessoa [número] — desafia pra batalha",
    "!aceitar [número] / !atacar — aceita e ataca por turnos",
    "!trocar @pessoa meuNum numDele — troca Pokémon",
    "!evoluir numero — evolui teu Pokémon",
    "!leilao numero preco — leiloa (!lance / !fecharleilao)",
    "!rankpoke — maiores treinadores",
    "",
    "*🐾 Pet*",
    "!adotarpet nome — adota um pet surpresa",
    "!pet — vê teu pet · !alimentar · !brincar",
    "!rankpet — pets mais fortes",
    "",
    "*💍 Social do grupo*",
    "!jornal — jornal do grupo com dados reais da galera",
    "!perfil — teu cartão no grupo",
    "!casar @pessoa / !divorciar",
    "!aniversario 25/12 — o bot comemora no dia",
    "!enquete Pergunta? | opção 1 | opção 2 (!votar numero)",
    "!carta @pessoa texto — carta anônima",
    "!crush @pessoa — match secreto 💘",
    "!mural — recados fixos do grupo",
    "!amigosecreto entrar — amigo secreto do grupo",
    "!regras — regras · !infogrupo — dados do grupo",
    "",
    "*🔞 +18*",
    "!18 — menu +18",
    "!cantada · !safadeza · !fig18",
    "!verdade18 · !desafio18 · !eununca",
    "!beijo @pessoa — manda um beijo",
    "",
    "*🛡️ Administração (só admins)*",
    "!marcar aviso — marca todo mundo",
    "!ban @pessoa — remove do grupo",
    "!promover @pessoa / !rebaixar @pessoa",
    "!advertir @pessoa — 3 advertências = remoção",
    "!apagar — responde uma mensagem e apaga pra todos",
    "!fechar / !abrir — só admins falam / todos falam",
    "!autofechar 22:00 / !autoabrir 08:00 / !horarios",
    "!antilink on|off — apaga link de quem não é admin",
    "!boasvindas on|off — boas-vindas automáticas",
    "!setregras texto — define as regras",
    "!inativos — quem nunca falou desde que cheguei",
    "!linkgrupo — link de convite",
  ].join("\n");
}

// ---------- Golden + Pokémon ----------
export const BALLS = {
  pokebola: { label: "Pokébola", price: 50, mult: 1 },
  great: { label: "Great Ball", price: 120, mult: 1.5 },
  ultra: { label: "Ultra Ball", price: 300, mult: 2.2 },
  master: { label: "Master Ball", price: 5000, mult: 99 },
};
export function ballKey(text) {
  const t = normalizeAnswer(text || "").replace(/ /g, "");
  if (["pokebola", "poke", "bola"].includes(t)) return "pokebola";
  if (["great", "greatball"].includes(t)) return "great";
  if (["ultra", "ultraball"].includes(t)) return "ultra";
  if (["master", "masterball"].includes(t)) return "master";
  return null;
}

export const RARITIES = {
  comum: { label: "comum", weight: 62, catchRate: 0.65, gold: 20, emoji: "⚪" },
  incomum: { label: "incomum", weight: 27, catchRate: 0.45, gold: 50, emoji: "🟢" },
  raro: { label: "raro", weight: 9, catchRate: 0.25, gold: 150, emoji: "🔵" },
  lendario: { label: "lendário", weight: 2, catchRate: 0.08, gold: 500, emoji: "🟡" },
};

export const POKEMON = {
  comum: "Pidgey,Rattata,Zubat,Geodude,Magikarp,Caterpie,Weedle,Sentret,Hoothoot,Ledyba,Spinarak,Marill,Hoppip,Sunkern,Wooper,Slugma,Swinub,Remoraid,Zigzagoon,Wurmple,Seedot,Lotad,Taillow,Wingull,Shroomish,Whismur,Skitty,Plusle,Minun,Gulpin,Numel,Spoink,Spinda,Trapinch,Swablu,Barboach,Corphish,Baltoy,Feebas,Shuppet,Duskull,Tropius,Chimecho,Absol,Snorunt,Spheal,Clamperl,Luvdisc".split(","),
  incomum: "Pikachu,Eevee,Bulbasaur,Charmander,Squirtle,Chikorita,Cyndaquil,Totodile,Treecko,Torchic,Mudkip,Vulpix,Growlithe,Abra,Machop,Psyduck,Poliwag,Bellsprout,Tentacool,Ponyta,Slowpoke,Magnemite,Doduo,Seel,Grimer,Shellder,Gastly,Onix,Drowzee,Krabby,Voltorb,Exeggcute,Cubone,Lickitung,Koffing,Rhyhorn,Chansey,Tangela,Kangaskhan,Horsea,Goldeen,Staryu,Scyther,Jynx,Electabuzz,Magmar,Pinsir,Tauros,Lapras,Ditto,Porygon,Omanyte,Kabuto,Aerodactyl,Snorlax,Dratini".split(","),
  raro: "Gengar,Alakazam,Machamp,Golem,Gyarados,Charizard,Blastoise,Venusaur,Raichu,Ninetales,Arcanine,Poliwrath,Slowbro,Magneton,Marowak,Weezing,Rhydon,Seadra,Starmie,Scizor,Umbreon,Espeon,Steelix,Heracross,Skarmory,Houndoom,Kingdra,Blissey,Tyranitar,Salamence,Metagross,Garchomp,Lucario".split(","),
  lendario: "Mewtwo,Mew,Lugia,Ho-Oh,Celebi,Kyogre,Groudon,Rayquaza,Jirachi,Deoxys,Dialga,Palkia,Giratina,Darkrai,Shaymin,Arceus,Articuno,Zapdos,Moltres,Entei,Raikou,Suicune,Regirock,Regice,Registeel,Latias,Latios".split(","),
};

export function rollPokemon(rng = Math.random) {
  const total = Object.values(RARITIES).reduce((s, r) => s + r.weight, 0);
  let roll = rng() * total;
  let rarity = "comum";
  for (const [key, r] of Object.entries(RARITIES)) {
    roll -= r.weight;
    if (roll < 0) { rarity = key; break; }
  }
  const list = POKEMON[rarity];
  const name = list[Math.floor(rng() * list.length)];
  const levelRange = { comum: [2, 20], incomum: [5, 30], raro: [15, 45], lendario: [40, 70] }[rarity];
  const level = levelRange[0] + Math.floor(rng() * (levelRange[1] - levelRange[0] + 1));
  const shiny = rng() < 1 / 128;
  return { name, rarity, level, shiny };
}

export function captureChance(rarity, ball) {
  if (ball === "master") return 1;
  const base = RARITIES[rarity]?.catchRate ?? 0.5;
  const mult = BALLS[ball]?.mult ?? 1;
  return Math.min(0.95, base * mult);
}

export function dailyReward(streak, rng = Math.random) {
  return 150 + Math.min(200, Math.max(0, streak - 1) * 20) + Math.floor(rng() * 101);
}

export function fmtGold(n) {
  return `${Number(n || 0).toLocaleString("pt-BR")} 🪙`;
}

// Picaretas da mineração de Goldens (compradas com Goldens na !loja).
export const PICKAXES = [
  { label: "Picareta de madeira", price: 0, min: 15, max: 50 },
  { label: "Picareta de pedra", price: 500, min: 30, max: 90 },
  { label: "Picareta de ferro", price: 1500, min: 60, max: 160 },
  { label: "Picareta de ouro", price: 4000, min: 120, max: 300 },
  { label: "Picareta de diamante", price: 10000, min: 250, max: 600 },
];
export function mineYield(pickaxeLevel = 0, rng = Math.random) {
  const p = PICKAXES[Math.min(pickaxeLevel, PICKAXES.length - 1)];
  let amount = p.min + Math.floor(rng() * (p.max - p.min + 1));
  let gem = false;
  if (rng() < 0.08) { amount *= 3; gem = true; }
  return { amount, gem };
}

// Slot de Goldens: 3 iguais paga bem, 2 iguais devolve um pouco.
export const SLOT_SYMBOLS = ["🍒", "🍋", "🍇", "⭐", "💎", "7️⃣"];
export function slotSpin(bet, rng = Math.random) {
  const reels = [0, 1, 2].map(() => SLOT_SYMBOLS[Math.floor(rng() * SLOT_SYMBOLS.length)]);
  const counts = {};
  for (const r of reels) counts[r] = (counts[r] || 0) + 1;
  const best = Math.max(...Object.values(counts));
  let mult = 0;
  if (best === 3) mult = reels[0] === "7️⃣" ? 25 : reels[0] === "💎" ? 15 : 8;
  else if (best === 2) mult = 1.5;
  return { reels, payout: Math.floor(bet * mult), mult };
}

export function fmtPoke(n) {
  return `${Number(n || 0).toLocaleString("pt-BR")} Pokécoins`;
}

// IDs na Pokédex nacional, pra foto oficial de cada espécie.
export const POKEMON_IDS = {"Pidgey": 16, "Rattata": 19, "Zubat": 41, "Geodude": 74, "Magikarp": 129, "Caterpie": 10, "Weedle": 13, "Sentret": 161, "Hoothoot": 163, "Ledyba": 165, "Spinarak": 167, "Marill": 183, "Hoppip": 187, "Sunkern": 191, "Wooper": 194, "Slugma": 218, "Swinub": 220, "Remoraid": 223, "Zigzagoon": 263, "Wurmple": 265, "Seedot": 273, "Lotad": 270, "Taillow": 276, "Wingull": 278, "Shroomish": 285, "Whismur": 293, "Skitty": 300, "Plusle": 311, "Minun": 312, "Gulpin": 316, "Numel": 322, "Spoink": 325, "Spinda": 327, "Trapinch": 328, "Swablu": 333, "Barboach": 339, "Corphish": 341, "Baltoy": 343, "Feebas": 349, "Shuppet": 353, "Duskull": 355, "Tropius": 357, "Chimecho": 358, "Absol": 359, "Snorunt": 361, "Spheal": 363, "Clamperl": 366, "Luvdisc": 370, "Pikachu": 25, "Eevee": 133, "Bulbasaur": 1, "Charmander": 4, "Squirtle": 7, "Chikorita": 152, "Cyndaquil": 155, "Totodile": 158, "Treecko": 252, "Torchic": 255, "Mudkip": 258, "Vulpix": 37, "Growlithe": 58, "Abra": 63, "Machop": 66, "Psyduck": 54, "Poliwag": 60, "Bellsprout": 69, "Tentacool": 72, "Ponyta": 77, "Slowpoke": 79, "Magnemite": 81, "Doduo": 84, "Seel": 86, "Grimer": 88, "Shellder": 90, "Gastly": 92, "Onix": 95, "Drowzee": 96, "Krabby": 98, "Voltorb": 100, "Exeggcute": 102, "Cubone": 104, "Lickitung": 108, "Koffing": 109, "Rhyhorn": 111, "Chansey": 113, "Tangela": 114, "Kangaskhan": 115, "Horsea": 116, "Goldeen": 118, "Staryu": 120, "Scyther": 123, "Jynx": 124, "Electabuzz": 125, "Magmar": 126, "Pinsir": 127, "Tauros": 128, "Lapras": 131, "Ditto": 132, "Porygon": 137, "Omanyte": 138, "Kabuto": 140, "Aerodactyl": 142, "Snorlax": 143, "Dratini": 147, "Gengar": 94, "Alakazam": 65, "Machamp": 68, "Golem": 76, "Gyarados": 130, "Charizard": 6, "Blastoise": 9, "Venusaur": 3, "Raichu": 26, "Ninetales": 38, "Arcanine": 59, "Poliwrath": 62, "Slowbro": 80, "Magneton": 82, "Marowak": 105, "Weezing": 110, "Rhydon": 112, "Seadra": 117, "Starmie": 121, "Scizor": 212, "Umbreon": 197, "Espeon": 196, "Steelix": 208, "Heracross": 214, "Skarmory": 227, "Houndoom": 229, "Kingdra": 230, "Blissey": 242, "Tyranitar": 248, "Salamence": 373, "Metagross": 376, "Garchomp": 445, "Lucario": 448, "Mewtwo": 150, "Mew": 151, "Lugia": 249, "Ho-Oh": 250, "Celebi": 251, "Kyogre": 382, "Groudon": 383, "Rayquaza": 384, "Jirachi": 385, "Dialga": 483, "Palkia": 484, "Darkrai": 491, "Arceus": 493, "Articuno": 144, "Zapdos": 145, "Moltres": 146, "Entei": 244, "Raikou": 243, "Suicune": 245, "Regirock": 377, "Regice": 378, "Registeel": 379, "Latias": 380, "Latios": 381, "Deoxys": 386, "Giratina": 487, "Shaymin": 492};
export const pokemonImageUrl = (name) => POKEMON_IDS[name] ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${POKEMON_IDS[name]}.png` : null;

// Tempo até o próximo Pokémon: aleatório, revezando (10 min a ~1h),
// sem horário fixo e sem demorar várias horas.
export function randomSpawnDelayMs(rng = Math.random) {
  const minutes = [10, 15, 15, 20, 25, 30, 30, 40, 50, 60];
  const base = minutes[Math.floor(rng() * minutes.length)];
  return (base + rng() * 5) * 60_000;
}

// ---------- +18 (zoeira adulta, sem imagem explícita) ----------
export const ADULT18 = {
  cantadas: [
    "Você não é Wi-Fi, mas eu tô sentindo uma conexão forte aqui 📶😏",
    "Se beleza fosse crime, você pegava prisão perpétua 🚔🔥",
    "Você é o motivo do meu sorriso bobo olhando pro celular 📱😍",
    "Posso te seguir? Minha mãe mandou eu seguir meu sonho 💭",
    "Você não é pescoço, mas mexeu com a minha cabeça 😵‍💫",
    "Se eu fosse um gato, passava as 7 vidas com você 🐱",
    "Você é tão linda que até o Google te procura 🔍",
    "Me chama de relógio e me usa o tempo todo ⏰😏",
    "Você acredita em amor à primeira vista ou passo de novo? 👀",
    "Seu nome é Google? Porque você tem tudo que eu procuro 🔥",
  ],
  verdades: [
    "Qual foi o lugar mais inusitado onde você já beijou alguém?",
    "Você já ficou com alguém desse grupo? Conta aí 👀",
    "Qual é o seu maior crush secreto hoje?",
    "Já mandou mensagem pra pessoa errada querendo flertar?",
    "Qual parte do corpo você mais repara numa pessoa?",
    "Já sonhou com alguém daqui? Com quem?",
    "Qual foi a cantada mais vergonhosa que você já recebeu?",
    "Você prefere beijo lento ou beijo roubado?",
    "Já stalkearam seu perfil e você gostou? Quem?",
    "Qual é a sua maior fantasia romântica (pode ser leve)?",
  ],
  desafios: [
    "Manda uma cantada pra última pessoa que falou no grupo 😏",
    "Declara seu amor (de brincadeira) pra alguém do grupo em áudio 🎤",
    "Manda um emoji que represente seu crush do grupo 👀",
    "Troca sua foto de perfil por uma foto sua fazendo careta por 10 min 🤪",
    "Escreve o nome do seu crush de trás pra frente no grupo",
    "Manda um coração pra pessoa acima de você no chat ❤️",
    "Imita em áudio como você chamaria seu amor pra jantar 🍝",
    "Confessa um segredo bobo que ninguém do grupo sabe",
  ],
  eununca: [
    "Eu nunca fiquei com alguém do mesmo grupo de amigos 👀",
    "Eu nunca mandei mensagem bêbado pra ex 📱",
    "Eu nunca dormi abraçado com o travesseiro pensando em alguém",
    "Eu nunca stalkearam meu perfil e eu fingi que não vi",
    "Eu nunca beijei alguém cujo nome eu não sabia",
    "Eu nunca tive um sonho estranho com alguém do grupo",
    "Eu nunca fingi estar ocupado pra não responder um crush",
    "Eu nunca guardei print de conversa romântica",
  ],
};

export const SPICY18 = [
  "Hoje eu não quero dormir cedo, quero dormir tarde... e acompanhado 😏🔥",
  "Você tem um sorriso que me faz pensar em coisas que não posso falar aqui 👀",
  "Se eu te contar o que sonhei com você, você bloqueia ou pede mais? 😈",
  "Tem gente que é colírio pros olhos, você é colírio pro corpo todo 🔥",
  "Meu lugar favorito é onde você estiver... de preferência bem perto 😏",
  "Você não é travesseiro, mas eu queria dormir agarrado em você 🛏️",
  "Cuidado comigo, eu sou igual a fogo: quem brinca, se queima 🔥😈",
  "Se beijo fosse mensagem, eu te mandava textão todo dia 💋",
  "Você é o tipo de problema que eu quero ter toda noite 🌙",
  "Não sou ciumento, só não gosto de dividir o que é meu 😏",
];
