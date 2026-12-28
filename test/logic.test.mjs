import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseCommand,
  isLink,
  parseTimeHHMM,
  levelFromXp,
  shipPercent,
  normalizeAnswer,
  isProtectedGroupName,
  menuText,
  QUIZ,
} from "../src/logic.mjs";

test("parseCommand aceita ! e . e tira acento", () => {
  assert.deepEqual(parseCommand("!menu"), { name: "menu", args: [], argText: "" });
  assert.equal(parseCommand(".IA qual a capital?").name, "ia");
  assert.equal(parseCommand("!nível").name, "nivel");
  assert.equal(parseCommand("oi pessoal"), null);
  assert.equal(parseCommand("!"), null);
});

test("isLink detecta link e ignora texto comum", () => {
  assert.equal(isLink("entra https://chat.whatsapp.com/abc"), true);
  assert.equal(isLink("visita www.exemplo.com"), true);
  assert.equal(isLink("bom dia pessoal, tudo bem?"), false);
});

test("parseTimeHHMM valida horário", () => {
  assert.equal(parseTimeHHMM("22:00"), "22:00");
  assert.equal(parseTimeHHMM("8:05"), "08:05");
  assert.equal(parseTimeHHMM("25:00"), null);
  assert.equal(parseTimeHHMM("agora"), null);
});

test("nível e ship são estáveis", () => {
  assert.equal(levelFromXp(0), 1);
  assert.ok(levelFromXp(1000) > levelFromXp(10));
  const a = shipPercent("111@s.whatsapp.net", "222@s.whatsapp.net", "2026-12-25");
  const b = shipPercent("222@s.whatsapp.net", "111@s.whatsapp.net", "2026-12-25");
  assert.equal(a, b);
  assert.ok(a >= 0 && a <= 100);
});

test("grupos de outros projetos são protegidos", () => {
  assert.equal(isProtectedGroupName("Loja — clientes", "loja,ofertas"), true);
  assert.equal(isProtectedGroupName("Ofertas da semana", "loja,ofertas"), true);
  assert.equal(isProtectedGroupName("Loja — clientes"), false);
  assert.equal(isProtectedGroupName("Resenha dos amigos"), false);
});

test("quiz e menu íntegros", () => {
  assert.ok(QUIZ.length >= 10);
  for (const item of QUIZ) assert.ok(item.q && item.a.length);
  assert.equal(normalizeAnswer("Pacífico!"), "pacifico");
  const menu = menuText("Teste Bot");
  for (const cmd of ["!fig", "!figsom", "!ia", "!marcar", "!ban", "!autofechar"])
    assert.ok(menu.includes(cmd), cmd);
});

import { rollPokemon, captureChance, dailyReward, ballKey, POKEMON } from "../src/logic.mjs";
test("pokemon: raridade, shiny e chance de captura", () => {
  const lendario = rollPokemon(() => 0.999);
  assert.equal(lendario.rarity, "lendario");
  assert.ok(POKEMON.lendario.includes(lendario.name));
  assert.equal(captureChance("lendario", "master"), 1);
  assert.ok(captureChance("comum", "ultra") <= 0.95);
  assert.ok(captureChance("raro", "ultra") > captureChance("raro", "pokebola"));
  assert.equal(ballKey("ultra"), "ultra");
  assert.equal(ballKey("pokébola"), "pokebola");
  assert.ok(dailyReward(1, () => 0) >= 150);
  assert.ok(dailyReward(30, () => 0) > dailyReward(1, () => 0));
});

import { mineYield, slotSpin, PICKAXES } from "../src/logic.mjs";
test("mineração e slot de Goldens", () => {
  const m = mineYield(0, (() => { const seq=[0,0.5]; let i=0; return () => seq[i++]; })());
  assert.equal(m.amount, PICKAXES[0].min);
  assert.ok(mineYield(4, () => 0.5).amount > mineYield(0, () => 0.5).amount);
  const jackpot = slotSpin(100, () => 0.99);
  assert.equal(jackpot.reels[0], "7️⃣");
  assert.equal(jackpot.payout, 2500);
  const lose = slotSpin(100, (() => { const seq = [0, 0.3, 0.6]; let i = 0; return () => seq[i++]; })());
  assert.equal(lose.payout, 0);
});

import { randomSpawnDelayMs } from "../src/logic.mjs";
test("tempo do próximo pokémon é aleatório entre 10min e ~1h", () => {
  for (let i = 0; i < 200; i++) {
    const d = randomSpawnDelayMs();
    assert.ok(d >= 10 * 60_000 && d <= 65 * 60_000);
  }
});
