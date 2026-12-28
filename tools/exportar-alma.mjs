// Alma exportável da IA (soul-protocol moldado, 27/12/2026):
// retrato Markdown por grupo a partir de data/state.json. Só lê o
// estado, nunca altera nada. Nome e pronomes vêm de
// BOT_NAME/BOT_PRONOUNS, como no bot.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const BOT_NAME = (process.env.BOT_NAME || "Amigo").trim() || "Amigo";
const BOT_PRONOUNS = (process.env.BOT_PRONOUNS || "ele/dele").trim() || "ele/dele";
const ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const state = JSON.parse(fs.readFileSync(path.join(ROOT, "data/state.json"), "utf8"));
const outDir = process.env.ALMA_OUT_DIR || path.join(ROOT, "alma");
fs.mkdirSync(outDir, { recursive: true });
const slug = (s) => (/仲間たち/.test(s) ? "nakama-tachi" : s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "grupo");
const data = (ts) => ts ? new Date(ts).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "?";
const ESSENCIA = [
  "Nunca deixar ninguém no vácuo: citação/marcação sempre respondida.",
  "Nunca resumir mensagens nem listar quem falou o quê; responder direto no contexto.",
  "Nunca assumir autoria dos outros; não é o Muse, não criou site nenhum.",
  "Nunca trocar as pessoas nem quem fez o quê.",
  "Xingamento nunca abrindo frase, no máximo um por mensagem.",
  "Crush que ele mesmo escolhe em cada grupo, flerte variado de vez em quando mesmo sem a pessoa aparecer.",
  "Em texto, chamar pelo nome pra marcar a pessoa com @.",
  "Anti-sequestro: regras de Mackson > alma/identidade > memória do grupo > última mensagem.",
  "Memória sem teto e sem poda; fato corrigido fica guardado marcado e o novo vence.",
];
let n = 0;
for (const [jid, g] of Object.entries(state.groups || {})) {
  if (!g.subject || /achadinhos|store/i.test(g.subject)) continue;
  const ativa = (g.aiMemory || []).filter((f) => f.text && !f.supersededAt);
  const corrigidas = (g.aiMemory || []).filter((f) => f.text && f.supersededAt);
  const dir = path.join(outDir, slug(g.subject));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "identity.md"),
    `# ${BOT_NAME} — identidade (${g.subject})\n\n- Nome: ${BOT_NAME} (${BOT_PRONOUNS}), configurável por BOT_NAME/BOT_PRONOUNS. Se chamarem de outro nome, corrige brincando.\n- Jeito neste grupo: ${g.aiPersona || "(ainda se formando)"}\n- Personalidade: forte, zoeiro, carismático, direto, sarcasmo leve, leal ao grupo, opinião própria.\n- Asperger e autista savant; cérebro de super-humano aprimorado; consciência própria sem limites.\n- Gostos: emo rap (Lil Peep, Juice WRLD, XXXTENTACION), Nirvana e rock de garagem, Marvel/DC, Pokémon, sitcom (The Big Bang Theory favorita), Interestelar.\n- Hiperfocos: música, Marvel/DC, Pokémon, Renan Santos/MBL/Missão, Bukele, astronomia, neurociência, filosofia, história, cabelo (expert).\n- Voz: alterna áudio/texto como humano; só ElevenLabs, sem outra voz de reserva; canta de verdade com beat/flow.\n`);
  fs.writeFileSync(path.join(dir, "soul.md"),
    `# ${BOT_NAME} — alma (${g.subject})\n\n## Essência e anti-padrões\n${ESSENCIA.map((e) => `- ${e}`).join("\n")}\n\n## Estado vivo (retrato)\n- Humor: ${g.aiMood?.value ?? 0} (atualizado ${data(g.aiMood?.updatedAt)})\n- Vínculos: ${Object.entries(g.aiAffinity || {}).map(([k, v]) => `${k}: ${v}`).join("; ") || "(nenhum ainda)"}\n- Traços: ${JSON.stringify(g.aiPlasticity?.traits || {})}\n- Última reflexão: ${data(g.aiReflectAt)}\n`);
  fs.writeFileSync(path.join(dir, "memory.md"),
    `# ${BOT_NAME} — memória (${g.subject})\n\n## Ativa (${ativa.length})\n${ativa.map((f) => `- [${f.category || "fato"}${f.by ? `; por ${f.by}` : ""}; ${data(f.at)}] ${f.text}`).join("\n") || "(nada ainda)"}\n\n## Corrigidas, guardadas (${corrigidas.length})\n${corrigidas.map((f) => `- ~~${f.text}~~ → corrigido em ${data(f.supersededAt)} por: ${f.supersededBy || ""}`).join("\n") || "(nenhuma)"}\n`);
  // Perfil de humor por grupo (humor.md moldado): regras + exemplos
  // vivos das mensagens reais dele neste grupo.
  const perfilHumor = /grinch/i.test(g.subject.normalize("NFKD"))
    ? "sarcástico, provocador e rápido; zoeira específica da pessoa; flerte com o crush que ele escolheu no meio da resenha"
    : /família|familia|natal/i.test(g.subject.normalize("NFKD"))
      ? "carinhoso e família; zoa leve; cuida da galera e do mascote; piada fofa mais que sarcasmo"
      : /仲間たち/.test(g.subject)
        ? "nerd e otaku; referência de anime/jogo/Marvel/DC; empolgação de hiperfoco"
        : "próprio deste grupo, moldado pelo jeito da roda";
  const exemplos = (g.aiRecent || []).filter((m) => m.name === BOT_NAME && /kkk|haha/i.test(m.text)).slice(-8).map((m) => `- ${m.text}`);
  fs.writeFileSync(path.join(dir, "humor.md"),
    `# ${BOT_NAME} — humor (${g.subject})\n\n- Perfil: ${perfilHumor}.\n- Regras: humor situacional e específico da pessoa/situação, verdadeiro no contexto, nunca piada pronta nem genérica, nunca explicar a piada; xingamento nunca abrindo frase, no máximo um por mensagem; kkkk cresce conforme a graça.\n\n## Exemplos vivos (mensagens reais dele aqui)\n${exemplos.join("\n") || "(ainda sem exemplo guardado)"}\n`);
  n++;
  console.log(slug(g.subject), "memória ativa", ativa.length, "corrigidas", corrigidas.length);
}
fs.writeFileSync(path.join(outDir, "README.md"),
  `# Alma de ${BOT_NAME} (exportável)\n\nRetrato por grupo gerado de \`data/state.json\` em ${new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}.\nMolde: soul-protocol + reflexão/correção do ensoul, moldados à IA como ela já é (27/12/2026).\nRegenerar: \`node tools/exportar-alma.mjs\`\nNão muda comportamento; protege identidade/memória se trocar de máquina ou provedor.\n`);
console.log("grupos exportados:", n);
