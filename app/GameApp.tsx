"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownToLine, ArrowLeft, BookOpen, Check, ChevronRight, CircleHelp, Compass, Crosshair,
  Dices, FileText, Heart, Map, MessageCircle, Plus, Save, ScrollText, Shield, Swords,
  UserRound, Users, WandSparkles, X,
} from "lucide-react";
import { UNIVERSES, getUniverse } from "@/lib/universes";
import type { Campaign, CampaignTab, Character, GameNPC, GameItem, LogEntry, Place, UniverseId } from "@/lib/types";

const STORAGE_KEY = "grimorio-campanhas-v1";
const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const now = () => new Date().toISOString();
const rollDie = (sides: number) => Math.floor(Math.random() * sides) + 1;
const initialCombat = {
  active: false,
  round: 1,
  playerPosition: 42,
  enemyPosition: 21,
  enemyName: "Ameaça desconhecida",
  enemyHp: 12,
  enemyMaxHp: 12,
  allyActive: false,
};

const tabs: { id: CampaignTab; label: string; icon: typeof BookOpen }[] = [
  { id: "grimorio", label: "Grimório", icon: BookOpen },
  { id: "ficha", label: "Ficha", icon: UserRound },
  { id: "mundo", label: "Mundo", icon: Compass },
  { id: "pistas", label: "Pistas & itens", icon: FileText },
  { id: "npcs", label: "NPCs", icon: Users },
  { id: "diario", label: "Diário", icon: ScrollText },
  { id: "combate", label: "Combate", icon: Swords },
];

function freshCampaign(universeId: UniverseId, heroName: string, campaignName: string, origin: string, occupation: string, advantages: string[], disadvantage: string): Campaign {
  const universe = getUniverse(universeId);
  const timestamp = now();
  const character: Character = {
    name: heroName.trim() || "Viajante",
    origin,
    occupation,
    attributes: Object.fromEntries(universe.attributes.map((attribute) => [attribute, 2])),
    maxHp: 24,
    hp: 24,
    maxEnergy: 10,
    energy: 10,
    level: 1,
    xp: 0,
    unspentAttributePoints: 0,
    currency: 12,
    advantages,
    disadvantage,
    inventory: ["Kit de viagem", "Anotações pessoais"],
  };
  return {
    id: makeId(),
    name: campaignName.trim() || `Crônicas de ${character.name}`,
    universe: universeId,
    createdAt: timestamp,
    updatedAt: timestamp,
    character,
    scene: universe.opening,
    log: [{ id: makeId(), speaker: "system", text: `Campanha criada em ${universe.name}. ${universe.opening}`, createdAt: timestamp, kind: "scene" }],
    places: [{ id: makeId(), name: "Local de abertura", status: "Atual", description: universe.opening }],
    npcs: [],
    items: [],
    journal: [],
    rumors: [],
    combat: { ...initialCombat },
  };
}

function labelDate(value: string) {
  try { return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }); }
  catch { return ""; }
}

export default function Home() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [activeId, setActiveId] = useState("");
  const [ready, setReady] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [universeId, setUniverseId] = useState<UniverseId>("dark-fantasy");
  const [heroName, setHeroName] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [origin, setOrigin] = useState("");
  const [occupation, setOccupation] = useState("");
  const [advantages, setAdvantages] = useState<string[]>([]);
  const [disadvantage, setDisadvantage] = useState("");
  const [tab, setTab] = useState<CampaignTab>("grimorio");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"action" | "off">("action");
  const [offAnswer, setOffAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [rollAttribute, setRollAttribute] = useState("");
  const [rollResult, setRollResult] = useState("");
  const [placeDraft, setPlaceDraft] = useState("");
  const [placeDescription, setPlaceDescription] = useState("");
  const [npcDraft, setNpcDraft] = useState("");
  const [npcDescription, setNpcDescription] = useState("");
  const [journalDraft, setJournalDraft] = useState("");
  const [rumorDraft, setRumorDraft] = useState("");
  const [itemDraft, setItemDraft] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [toast, setToast] = useState("");
  const [showCampaigns, setShowCampaigns] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const logBottom = useRef<HTMLDivElement>(null);

  /* eslint-disable react-hooks/set-state-in-effect -- Hydrate browser storage after mount to avoid an SSR mismatch. */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { campaigns?: Campaign[]; activeId?: string };
        const list = Array.isArray(saved.campaigns) ? saved.campaigns : [];
        setCampaigns(list);
        setActiveId(saved.activeId && list.some((campaign) => campaign.id === saved.activeId) ? saved.activeId : list[0]?.id ?? "");
      }
    } catch {
      setError("Não consegui ler o salvamento deste navegador. Você ainda pode importar um backup JSON.");
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ campaigns, activeId })); }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Show a useful message when local storage rejects a save.
    catch { setToast("O armazenamento do navegador está cheio. Exporte um backup e remova campanhas antigas."); }
  }, [campaigns, activeId, ready]);

  useEffect(() => {
    if (tab === "grimorio") logBottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [campaigns, activeId, busy, tab]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const campaign = useMemo(() => campaigns.find((item) => item.id === activeId) ?? null, [campaigns, activeId]);
  const universe = campaign ? getUniverse(campaign.universe) : getUniverse(universeId);

  function updateCampaign(updater: (current: Campaign) => Campaign) {
    if (!activeId) return;
    setCampaigns((current) => current.map((item) => item.id === activeId ? { ...updater(item), updatedAt: now() } : item));
  }

  function startCampaign(event: FormEvent) {
    event.preventDefault();
    if (!origin || !occupation) return;
    const created = freshCampaign(universeId, heroName, campaignName, origin, occupation, advantages, disadvantage);
    setCampaigns((current) => [created, ...current]);
    setActiveId(created.id);
    setIsCreating(false);
    setTab("grimorio");
    setAdvantages([]);
    setDisadvantage("");
    setToast("Campanha criada e salvamento automático ativado.");
  }

  function toggleAdvantage(value: string) {
    setAdvantages((current) => current.includes(value) ? current.filter((item) => item !== value) : current.length < 2 ? [...current, value] : current);
  }

  async function askMaster(requestMode: "start" | "action" | "off", override?: string) {
    if (!campaign || busy) return;
    const userMessage = (override ?? message).trim();
    if (requestMode !== "start" && !userMessage) return;
    setBusy(true);
    setError("");
    setOffAnswer("");
    if (requestMode === "action") {
      const playerEntry: LogEntry = { id: makeId(), speaker: "player", text: userMessage, createdAt: now(), kind: "action" };
      updateCampaign((current) => ({ ...current, log: [...current.log, playerEntry] }));
      setMessage("");
    }
    try {
      const history = campaign.log.filter((entry) => entry.speaker !== "system").slice(-10).map((entry) => ({ role: entry.speaker === "gm" ? "model" : "user", text: entry.text }));
      const response = await fetch("/api/master", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          universeId: campaign.universe,
          mode: requestMode,
          message: userMessage,
          character: campaign.character,
          scene: campaign.scene,
          history: requestMode === "start" ? [] : history,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "O Mestre não conseguiu responder.");
      if (requestMode === "off") {
        setOffAnswer(result.text);
      } else {
        const gmEntry: LogEntry = { id: makeId(), speaker: "gm", text: result.text, createdAt: now(), kind: requestMode === "start" ? "scene" : "action" };
        updateCampaign((current) => ({ ...current, log: [...current.log, gmEntry], scene: result.text.slice(0, 1000) }));
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Falha ao chamar o Mestre.");
    } finally {
      setBusy(false);
    }
  }

  function rollD20() {
    if (!campaign) return;
    const attribute = rollAttribute || Object.keys(campaign.character.attributes)[0];
    if (!attribute) return;
    const die = rollDie(20);
    const total = die + (campaign.character.attributes[attribute] ?? 0);
    setRollResult(`${die} + ${campaign.character.attributes[attribute] ?? 0} (${attribute}) = ${total}`);
    updateCampaign((current) => ({ ...current, log: [...current.log, { id: makeId(), speaker: "system", text: `Rolagem: d20 (${die}) + ${attribute} (${current.character.attributes[attribute] ?? 0}) = ${total}.`, createdAt: now(), kind: "action" }] }));
  }

  function exportBackup() {
    const data = JSON.stringify({ version: 1, exportedAt: now(), campaigns }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `grimorio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setToast("Backup exportado.");
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incoming: Campaign[] = Array.isArray(parsed) ? parsed : parsed.campaigns;
      if (!Array.isArray(incoming) || incoming.some((item) => !item?.id || !item?.character || !item?.universe)) throw new Error("O arquivo não parece ser um backup válido do Grimório.");
      setCampaigns((current) => {
        const ids = new Set(current.map((item) => item.id));
        return [...incoming.filter((item) => !ids.has(item.id)), ...current];
      });
      if (incoming[0]) setActiveId(incoming[0].id);
      setToast(`${incoming.length} campanha(s) importada(s).`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível importar o arquivo.");
    } finally {
      event.target.value = "";
    }
  }

  function addPlace(event: FormEvent) {
    event.preventDefault();
    if (!placeDraft.trim()) return;
    const place: Place = { id: makeId(), name: placeDraft.trim(), status: "Descoberto", description: placeDescription.trim() || "Local registrado pelo jogador." };
    updateCampaign((current) => ({ ...current, places: [place, ...current.places] }));
    setPlaceDraft(""); setPlaceDescription("");
  }

  function addNPC(event: FormEvent) {
    event.preventDefault();
    if (!npcDraft.trim()) return;
    const npc: GameNPC = { id: makeId(), name: npcDraft.trim(), role: "Pessoa encontrada", status: "Conhecido", description: npcDescription.trim() || "Descrição ainda não registrada.", relation: "A definir", history: [] };
    updateCampaign((current) => ({ ...current, npcs: [npc, ...current.npcs] }));
    setNpcDraft(""); setNpcDescription("");
  }

  function addJournal(event: FormEvent) {
    event.preventDefault();
    if (!journalDraft.trim()) return;
    updateCampaign((current) => ({ ...current, journal: [`${labelDate(now())} — ${journalDraft.trim()}`, ...current.journal] }));
    setJournalDraft("");
  }

  function addRumor(event: FormEvent) {
    event.preventDefault();
    if (!rumorDraft.trim()) return;
    updateCampaign((current) => ({ ...current, rumors: [rumorDraft.trim(), ...current.rumors] }));
    setRumorDraft("");
  }

  function addItem(event: FormEvent) {
    event.preventDefault();
    if (!itemDraft.trim()) return;
    const item: GameItem = { id: makeId(), name: itemDraft.trim(), category: "Objeto", rarity: "Comum", description: itemDescription.trim() || "Descrição ainda não registrada.", identified: true };
    updateCampaign((current) => ({ ...current, items: [item, ...current.items], character: { ...current.character, inventory: [...current.character.inventory, item.name] } }));
    setItemDraft(""); setItemDescription("");
  }

  function startCombat() {
    if (!campaign) return;
    updateCampaign((current) => ({ ...current, combat: { ...initialCombat, active: true, enemyName: "Oponente", round: 1 }, log: [...current.log, { id: makeId(), speaker: "system", text: "A iniciativa foi aberta. Observe as posições no grid e escolha seu movimento.", createdAt: now(), kind: "combat" }] }));
    setTab("combate");
  }

  function finishCombatVictory(current: Campaign): Campaign {
    const character = { ...current.character, xp: current.character.xp + 25, currency: current.character.currency + 10 };
    let messageText = `Vitória! Você ganhou 25 XP e 10 ${universe.currency}.`;
    if (character.xp >= character.level * 50) {
      character.xp -= character.level * 50;
      character.level += 1;
      character.maxHp += 4;
      character.hp = Math.min(character.maxHp, character.hp + 4);
      character.maxEnergy += 2;
      character.energy = Math.min(character.maxEnergy, character.energy + 2);
      character.unspentAttributePoints += 1;
      messageText += ` Nível ${character.level}: +4 PV máximos, +2 ${universe.energy} e +1 ponto de atributo para distribuir na Ficha.`;
    }
    return { ...current, character, combat: { ...current.combat, active: false }, log: [...current.log, { id: makeId(), speaker: "system", text: messageText, createdAt: now(), kind: "combat" }] };
  }

  function attackEnemy(special = false) {
    if (!campaign?.combat.active || busy) return;
    const cost = special ? 3 : 0;
    if (special && campaign.character.energy < cost) { setToast(`Energia insuficiente. A habilidade custa ${cost}.`); return; }
    const die = rollDie(20);
    const key = rollAttribute || Object.keys(campaign.character.attributes)[0];
    const bonus = campaign.character.attributes[key] ?? 0;
    const damage = Math.max(1, rollDie(8) + bonus + (special ? 4 : 0));
    const retaliation = rollDie(4);
    const nextHp = Math.max(0, campaign.combat.enemyHp - damage);
    updateCampaign((current) => {
      let next: Campaign = {
        ...current,
        combat: { ...current.combat, enemyHp: nextHp },
        character: { ...current.character, energy: current.character.energy - cost },
        log: [...current.log, { id: makeId(), speaker: "system", text: `${special ? "Habilidade especial" : "Ataque"}: d20 (${die}) + ${bonus} (${key}). Dano causado: ${damage}.`, createdAt: now(), kind: "combat" }],
      };
      if (nextHp <= 0) return finishCombatVictory(next);
      const hp = Math.max(1, next.character.hp - retaliation);
      next = { ...next, character: { ...next.character, hp }, combat: { ...next.combat, round: next.combat.round + 1 }, log: [...next.log, { id: makeId(), speaker: "system", text: `${current.combat.enemyName} responde e causa ${retaliation} de dano.`, createdAt: now(), kind: "combat" }] };
      return next;
    });
    setToast(`Ataque rolado: d20 ${die}.`);
  }

  function moveOnGrid(position: number) {
    if (!campaign?.combat.active) return;
    if (position === campaign.combat.enemyPosition) { attackEnemy(); return; }
    const fromX = campaign.combat.playerPosition % 8;
    const fromY = Math.floor(campaign.combat.playerPosition / 8);
    const toX = position % 8;
    const toY = Math.floor(position / 8);
    const distance = Math.abs(fromX - toX) + Math.abs(fromY - toY);
    if (distance !== 1) { setToast("Movimente-se uma casa por vez."); return; }
    updateCampaign((current) => ({ ...current, combat: { ...current.combat, playerPosition: position } }));
  }

  function changeAttribute(attribute: string, amount: number) {
    if (!campaign || campaign.character.unspentAttributePoints <= 0) return;
    updateCampaign((current) => ({ ...current, character: { ...current.character, attributes: { ...current.character.attributes, [attribute]: current.character.attributes[attribute] + amount }, unspentAttributePoints: current.character.unspentAttributePoints - amount } }));
  }

  function switchCampaign(id: string) {
    setActiveId(id); setShowCampaigns(false); setTab("grimorio");
  }

  if (!ready) return <main className="loading-screen"><div className="sigil">G</div><p>Abrindo o Grimório…</p></main>;

  if (campaign) {
    const character = campaign.character;
    const hpPercent = Math.max(0, Math.min(100, (character.hp / character.maxHp) * 100));
    const energyPercent = Math.max(0, Math.min(100, (character.energy / character.maxEnergy) * 100));
    const distance = Math.abs((campaign.combat.playerPosition % 8) - (campaign.combat.enemyPosition % 8)) + Math.abs(Math.floor(campaign.combat.playerPosition / 8) - Math.floor(campaign.combat.enemyPosition / 8));
    const attrForRoll = rollAttribute || Object.keys(character.attributes)[0];
    return (
      <main className="app-shell" style={{ "--accent": universe.accent } as React.CSSProperties}>
        <header className="topbar">
          <button className="brand" onClick={() => { setActiveId(""); setIsCreating(false); }} aria-label="Voltar ao início"><span className="brand-mark">G</span><span><b>GRIMÓRIO</b><small>RPG SOLO · TEXTO</small></span></button>
          <div className="top-actions">
            <span className="save-indicator"><Save size={14} /> salvo neste navegador</span>
            <button className="icon-button" onClick={exportBackup} title="Exportar backup"><ArrowDownToLine size={17} /></button>
            <button className="icon-button" onClick={() => fileInput.current?.click()} title="Importar backup"><Plus size={17} /></button>
            <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importBackup} />
            <button className="button button-quiet" onClick={() => setShowCampaigns(!showCampaigns)}>{showCampaigns ? <X size={15} /> : <BookOpen size={15} />} Campanhas <span className="count-pill">{campaigns.length}</span></button>
            <button className="icon-button" onClick={() => fetch("/api/auth", { method: "DELETE" }).finally(() => window.location.reload())} title="Sair e bloquear o jogo"><Shield size={16} /></button>
          </div>
        </header>
        <section className="campaign-heading">
          <div><div className="eyebrow"><span className="status-dot" /> {universe.name} <span className="eyebrow-divider">/</span> CAMPANHA</div><h1>{campaign.name}</h1><p>{universe.subtitle}</p></div>
          <div className="hero-mini"><div className="avatar">{character.name.slice(0, 1).toUpperCase()}</div><div><strong>{character.name}</strong><small>Nível {character.level} · {character.occupation}</small></div></div>
        </section>
        {showCampaigns && <section className="campaign-switcher panel"><div className="section-heading"><div><span className="eyebrow">SUA BIBLIOTECA</span><h2>Campanhas salvas</h2></div><button className="button button-primary" onClick={() => { setActiveId(""); setIsCreating(true); setShowCampaigns(false); }}><Plus size={15} /> Nova campanha</button></div><div className="campaign-list">{campaigns.map((item) => { const world = getUniverse(item.universe); return <button className={`campaign-row ${item.id === activeId ? "selected" : ""}`} key={item.id} onClick={() => switchCampaign(item.id)}><span className="world-dot" style={{ background: world.accent }} /><span className="campaign-row-main"><b>{item.name}</b><small>{item.character.name} · {world.name}</small></span><small>{labelDate(item.updatedAt)}</small><ChevronRight size={17} /></button>; })}</div></section>}
        <nav className="tabs" aria-label="Seções da campanha">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={`tab-button ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}><Icon size={16} /><span>{label}</span></button>)}</nav>
        <div className="play-layout">
          <aside className="sidebar">
            <section className="panel status-panel"><div className="panel-kicker"><Shield size={14} /> ESTADO</div><div className="meter-block"><div className="meter-label"><span>PV</span><b>{character.hp} <small>/ {character.maxHp}</small></b></div><div className="meter"><i className="meter-hp" style={{ width: `${hpPercent}%` }} /></div></div><div className="meter-block"><div className="meter-label"><span>{universe.energy}</span><b>{character.energy} <small>/ {character.maxEnergy}</small></b></div><div className="meter"><i className="meter-energy" style={{ width: `${energyPercent}%` }} /></div></div><div className="side-stats"><span><small>XP</small><b>{character.xp} / {character.level * 50}</b></span><span><small>MOEDA</small><b>{character.currency} {universe.currency}</b></span></div></section>
            <section className="panel scene-card"><div className="panel-kicker"><Map size={14} /> CENA ATUAL</div><p>{campaign.scene}</p><button className="text-link" onClick={() => setTab("mundo")}>Ver localidades <ChevronRight size={14} /></button></section>
            <section className="panel quick-roll"><div className="panel-kicker"><Dices size={14} /> TESTE RÁPIDO</div><label className="field-label" htmlFor="roll-stat">Atributo</label><select id="roll-stat" className="select-field" value={attrForRoll} onChange={(event) => setRollAttribute(event.target.value)}>{Object.keys(character.attributes).map((attribute) => <option key={attribute}>{attribute}</option>)}</select><button className="button button-roll" onClick={rollD20}><Dices size={16} /> Rolar d20</button>{rollResult && <div className="roll-result">{rollResult}</div>}</section>
            <section className="panel master-note"><div className="panel-kicker"><CircleHelp size={14} /> COMO JOGAR</div><p>Descreva o que seu personagem tenta fazer. O Mestre conduz o mundo — as escolhas do personagem são sempre suas.</p></section>
          </aside>
          <section className="main-panel">
            {tab === "grimorio" && <div className="grimoire-view">
              <div className="book-header"><div><span className="eyebrow">LIVRO DE AVENTURA</span><h2>O fio da história</h2></div><span className="chapter-mark">{campaign.log.filter((entry) => entry.speaker === "gm").length ? `CENA ${String(campaign.log.filter((entry) => entry.speaker === "gm").length).padStart(2, "0")}` : "PRÓLOGO"}</span></div>
              <div className="story-scroll">{campaign.log.map((entry) => <article key={entry.id} className={`story-entry ${entry.speaker}`}><div className="story-label">{entry.speaker === "player" ? character.name : entry.speaker === "gm" ? "MESTRE" : entry.kind === "combat" ? "COMBATE" : "REGISTRO"}<span>{labelDate(entry.createdAt)}</span></div><p>{entry.text}</p></article>)}{busy && <article className="story-entry gm pending"><div className="story-label">MESTRE <span className="typing">CONSULTANDO O DESTINO…</span></div><p><i className="typing-dots">•••</i></p></article>}<div ref={logBottom} /></div>
              {error && <div className="error-note"><strong>Não foi possível chamar o Mestre.</strong><span>{error}</span></div>}
              {mode === "off" && offAnswer && <div className="off-answer"><div className="panel-kicker"><CircleHelp size={14} /> RESPOSTA FORA DE JOGO — NÃO AVANÇOU A CENA</div><p>{offAnswer}</p></div>}
              <div className="composer"><div className="composer-modes"><button className={mode === "action" ? "selected" : ""} onClick={() => setMode("action")}><Swords size={14} /> Agir como personagem</button><button className={mode === "off" ? "selected" : ""} onClick={() => setMode("off")}><MessageCircle size={14} /> Perguntar ao Mestre (off)</button></div><form onSubmit={(event) => { event.preventDefault(); askMaster(mode); }}><textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder={mode === "off" ? "Pergunte sobre uma regra ou detalhe já revelado…" : "O que seu personagem faz? Descreva sua ação…"} maxLength={3000} rows={3} disabled={busy} /><div className="composer-footer"><span>{mode === "off" ? "Sua pergunta não avança a cena." : "A IA descreve o mundo, nunca decide por você."}</span><button className="button button-primary" type="submit" disabled={busy || !message.trim()}>{busy ? "Aguarde…" : mode === "off" ? <><CircleHelp size={15} /> Perguntar</> : <><WandSparkles size={15} /> Enviar ação</>}</button></div></form><button className="text-link open-scene" onClick={() => askMaster("start")} disabled={busy}><Plus size={14} /> Pedir ao Mestre para abrir uma nova cena</button></div>
            </div>}
            {tab === "ficha" && <div className="content-view"><div className="section-heading"><div><span className="eyebrow">PERSONAGEM</span><h2>Ficha de {character.name}</h2></div><span className="level-badge">NÍVEL {character.level}</span></div><p className="subtle">{character.origin} · {character.occupation}</p><div className="sheet-meters"><div className="sheet-meter"><Heart size={17} /><span>Pontos de vida</span><b>{character.hp}/{character.maxHp}</b><div className="meter"><i className="meter-hp" style={{ width: `${hpPercent}%` }} /></div></div><div className="sheet-meter"><WandSparkles size={17} /><span>{universe.energy}</span><b>{character.energy}/{character.maxEnergy}</b><div className="meter"><i className="meter-energy" style={{ width: `${energyPercent}%` }} /></div></div></div><div className="section-subhead"><h3>Atributos</h3><span>{character.unspentAttributePoints} ponto(s) disponíveis</span></div><div className="attribute-grid">{Object.entries(character.attributes).map(([attribute, value]) => <div className="attribute-card" key={attribute}><span>{attribute}</span><b>{value >= 0 ? `+${value}` : value}</b>{character.unspentAttributePoints > 0 && <button onClick={() => changeAttribute(attribute, 1)} title={`Adicionar ponto a ${attribute}`}>+</button>}<small>Base · use em rolagens de d20</small></div>)}</div><div className="section-subhead"><h3>Vantagens & complicações</h3></div><div className="tag-list">{character.advantages.map((value) => <span className="tag positive" key={value}>{value}</span>)}{character.disadvantage && <span className="tag negative">Complicação: {character.disadvantage}</span>}</div><div className="section-subhead"><h3>Inventário</h3></div><div className="inventory-list">{character.inventory.map((item, index) => <span key={`${item}-${index}`}><span className="item-glyph">◇</span>{item}</span>)}</div><div className="section-subhead"><h3>Progressão</h3><span>{character.xp}/{character.level * 50} XP para o próximo nível</span></div><div className="xp-track"><i style={{ width: `${Math.min(100, character.xp / (character.level * 50) * 100)}%` }} /></div><p className="hint">Subir de nível aumenta automaticamente PV máximos em 4, {universe.energy} máximo em 2 e concede 1 ponto de atributo.</p></div>}
            {tab === "mundo" && <div className="content-view"><div className="section-heading"><div><span className="eyebrow">CARTOGRAFIA NARRATIVA</span><h2>Mundo & localidades</h2></div><Map size={20} className="section-icon" /></div><p className="subtle">Registre lugares encontrados. O mapa do V1 é textual e não usa imagens.</p><form className="inline-add-form" onSubmit={addPlace}><input className="text-input" value={placeDraft} onChange={(event) => setPlaceDraft(event.target.value)} placeholder="Nome da localidade" /><input className="text-input" value={placeDescription} onChange={(event) => setPlaceDescription(event.target.value)} placeholder="Descrição breve" /><button className="button button-primary" type="submit"><Plus size={15} /> Registrar</button></form><div className="card-list">{campaign.places.map((place) => <article className="info-card" key={place.id}><div className="info-card-top"><span className={`state-label ${place.status.toLowerCase()}`}>{place.status}</span><button className="delete-small" onClick={() => updateCampaign((current) => ({ ...current, places: current.places.filter((item) => item.id !== place.id) }))} aria-label="Apagar local"><X size={14} /></button></div><h3>{place.name}</h3><p>{place.description}</p></article>)}</div>{campaign.rumors.length > 0 && <><div className="section-subhead"><h3>Rumores ouvidos</h3></div><ul className="rumor-list">{campaign.rumors.map((rumor, i) => <li key={`${rumor}-${i}`}>{rumor}</li>)}</ul></>}</div>}
            {tab === "pistas" && <div className="content-view"><div className="section-heading"><div><span className="eyebrow">ARQUIVO DE CAMPANHA</span><h2>Documentos & itens</h2></div><FileText size={20} className="section-icon" /></div><p className="subtle">Anote pistas e cataloge objetos com descrições em texto. Segredos não são revelados automaticamente.</p><div className="form-card"><h3>Catalogar objeto identificado</h3><form className="inline-add-form" onSubmit={addItem}><input className="text-input" value={itemDraft} onChange={(event) => setItemDraft(event.target.value)} placeholder="Nome do objeto" /><input className="text-input" value={itemDescription} onChange={(event) => setItemDescription(event.target.value)} placeholder="Características, origem ou efeito conhecido" /><button className="button button-primary" type="submit"><Plus size={15} /> Adicionar</button></form></div>{campaign.items.length ? <div className="card-list">{campaign.items.map((item) => <article className="info-card" key={item.id}><div className="info-card-top"><span className="state-label known">{item.rarity} · {item.category}</span><button className="delete-small" onClick={() => updateCampaign((current) => ({ ...current, items: current.items.filter((value) => value.id !== item.id), character: { ...current.character, inventory: current.character.inventory.filter((name) => name !== item.name) } }))} aria-label="Apagar item"><X size={14} /></button></div><h3>{item.name}</h3><p>{item.identified ? item.description : "A descrição está bloqueada até a identificação narrativa."}</p></article>)}</div> : <div className="empty-state"><ScrollText size={24} /><p>Nenhum objeto catalogado ainda.</p></div>}</div>}
            {tab === "npcs" && <div className="content-view"><div className="section-heading"><div><span className="eyebrow">ELENCO DA AVENTURA</span><h2>Glossário de NPCs</h2></div><Users size={20} className="section-icon" /></div><p className="subtle">Registre aparência, relação e fatos descobertos sobre cada pessoa.</p><form className="stack-add-form" onSubmit={addNPC}><input className="text-input" value={npcDraft} onChange={(event) => setNpcDraft(event.target.value)} placeholder="Nome ou identificação" /><textarea className="text-input" value={npcDescription} onChange={(event) => setNpcDescription(event.target.value)} placeholder="Aparência, voz, comportamento ou pistas conhecidas" rows={2} /><button className="button button-primary" type="submit"><Plus size={15} /> Registrar NPC</button></form>{campaign.npcs.length ? <div className="card-list">{campaign.npcs.map((npc) => <NPCCard key={npc.id} npc={npc} onDelete={() => updateCampaign((current) => ({ ...current, npcs: current.npcs.filter((item) => item.id !== npc.id) }))} onStatus={(status) => updateCampaign((current) => ({ ...current, npcs: current.npcs.map((item) => item.id === npc.id ? { ...item, status } : item) }))} />)}</div> : <div className="empty-state"><Users size={24} /><p>Os NPCs que você registrar aparecem aqui.</p></div>}</div>}
            {tab === "diario" && <div className="content-view"><div className="section-heading"><div><span className="eyebrow">MEMÓRIA DA CAMPANHA</span><h2>Diário & rumores</h2></div><ScrollText size={20} className="section-icon" /></div><form className="stack-add-form" onSubmit={addJournal}><textarea className="text-input" value={journalDraft} onChange={(event) => setJournalDraft(event.target.value)} placeholder="Anote um acontecimento importante…" rows={2} /><button className="button button-primary" type="submit"><Plus size={15} /> Adicionar anotação</button></form><div className="section-subhead"><h3>Anotações</h3></div>{campaign.journal.length ? <div className="timeline-list">{campaign.journal.map((entry, index) => <div className="timeline-item" key={`${entry}-${index}`}><i />{entry}</div>)}</div> : <p className="empty-copy">Seu diário ainda está em branco.</p>}<div className="section-subhead"><h3>Rumores ouvidos</h3></div><form className="inline-add-form" onSubmit={addRumor}><input className="text-input" value={rumorDraft} onChange={(event) => setRumorDraft(event.target.value)} placeholder="Registrar um rumor" /><button className="button button-primary" type="submit"><Plus size={15} /> Guardar</button></form>{campaign.rumors.length > 0 && <ul className="rumor-list">{campaign.rumors.map((rumor, i) => <li key={`${rumor}-${i}`}>{rumor}<button onClick={() => updateCampaign((current) => ({ ...current, rumors: current.rumors.filter((_, index) => index !== i) }))}><X size={13} /></button></li>)}</ul>}<div className="section-subhead"><h3>Linha do tempo do Grimório</h3></div><div className="timeline-list">{campaign.log.slice().reverse().map((entry) => <div className="timeline-item" key={entry.id}><i /><span><b>{entry.speaker === "gm" ? "Mestre" : entry.speaker === "player" ? character.name : "Registro"}</b> · {entry.text.slice(0, 150)}{entry.text.length > 150 ? "…" : ""}<small>{labelDate(entry.createdAt)}</small></span></div>)}</div></div>}
            {tab === "combate" && <div className="content-view combat-view"><div className="section-heading"><div><span className="eyebrow">ARENA TÁTICA · 8 × 6</span><h2>Combate</h2></div><Crosshair size={20} className="section-icon" /></div>{!campaign.combat.active ? <div className="combat-intro"><div className="combat-sigil"><Swords size={26} /></div><h3>Prepare a arena</h3><p>O grid mostra posições e distância em casas. Não há mapa ilustrado: o cenário é descrito pelo Mestre em texto.</p><button className="button button-primary" onClick={startCombat}><Swords size={16} /> Iniciar encontro de treino</button></div> : <><div className="initiative-bar"><span className="turn-chip active"><span className="token player-token">{character.name.slice(0,1).toUpperCase()}</span> Seu turno</span>{campaign.combat.allyActive && <span className="turn-chip"><span className="token ally-token">A</span> Aliado</span>}<span className="turn-chip enemy-turn"><span className="token enemy-token">!</span> {campaign.combat.enemyName}</span><small>Rodada {campaign.combat.round}</small></div><div className="combat-grid" role="grid" aria-label="Grid tático de 8 por 6">{Array.from({ length: 48 }, (_, index) => { const isPlayer = index === campaign.combat.playerPosition; const isEnemy = index === campaign.combat.enemyPosition; const isAlly = campaign.combat.allyActive && index === campaign.combat.playerPosition - 1; return <button key={index} className={`grid-cell ${isPlayer ? "occupied-player" : ""} ${isEnemy ? "occupied-enemy" : ""} ${isAlly ? "occupied-ally" : ""}`} onClick={() => moveOnGrid(index)} aria-label={`Casa ${index + 1}${isPlayer ? ", personagem" : isEnemy ? ", inimigo" : ""}`}><span className="grid-mark">{isPlayer ? <span className="token player-token">{character.name.slice(0,1).toUpperCase()}</span> : isEnemy ? <span className="token enemy-token">!</span> : isAlly ? <span className="token ally-token">A</span> : ""}</span></button>; })}</div><div className="combat-status"><div><span className="eyebrow">ALVO</span><b>{campaign.combat.enemyName}</b><small>{campaign.combat.enemyHp}/{campaign.combat.enemyMaxHp} PV · {distance} casa(s)</small><div className="meter"><i className="meter-hp" style={{ width: `${campaign.combat.enemyHp / campaign.combat.enemyMaxHp * 100}%` }} /></div></div><div className="combat-buttons"><button className="button button-primary" onClick={() => attackEnemy(false)}><Swords size={15} /> Atacar</button><button className="button button-special" onClick={() => attackEnemy(true)}><WandSparkles size={15} /> Habilidade · 3 energia</button></div></div><div className="combat-controls"><button className="button button-quiet" onClick={() => updateCampaign((current) => ({ ...current, combat: { ...current.combat, allyActive: !current.combat.allyActive } }))}><Users size={15} /> {campaign.combat.allyActive ? "Dispensar aliado" : "Convocar aliado"}</button><button className="text-link" onClick={() => updateCampaign((current) => ({ ...current, combat: { ...current.combat, active: false }, log: [...current.log, { id: makeId(), speaker: "system", text: "O encontro foi encerrado manualmente.", createdAt: now(), kind: "combat" }] }))}>Encerrar combate</button></div></>}</div>}
          </section>
        </div>
        <footer className="app-footer"><span>GRIMÓRIO · VERSÃO INICIAL</span><span>Texto, escolhas e consequências.</span></footer>
        {toast && <div className="toast"><Check size={15} /> {toast}</div>}
      </main>
    );
  }

  const setupUniverse = getUniverse(universeId);
  return (
    <main className="setup-shell">
      <header className="topbar setup-topbar"><button className="brand" onClick={() => setIsCreating(false)}><span className="brand-mark">G</span><span><b>GRIMÓRIO</b><small>RPG SOLO · TEXTO</small></span></button><div className="top-actions"><span className="save-indicator"><Shield size={14} /> Seus dados ficam no navegador</span>{campaigns.length > 0 && <button className="button button-quiet" onClick={() => { setActiveId(campaigns[0].id); setIsCreating(false); }}><ArrowLeft size={15} /> Voltar à campanha</button>}</div></header>
      <section className="setup-hero"><span className="eyebrow"><span className="status-dot" /> UM LIVRO. SEIS UNIVERSOS. SUAS ESCOLHAS.</span><h1>Abra o seu<br /><em>próximo destino.</em></h1><p>Um RPG solo narrado por texto. Você decide o que seu personagem faz; o Mestre dá vida ao mundo e às consequências.</p></section>
      {error && <div className="error-note setup-error"><strong>Aviso</strong><span>{error}</span></div>}
      {!isCreating ? <><div className="section-heading setup-section-heading"><div><span className="eyebrow">ESCOLHA UM UNIVERSO</span><h2>Que história vamos contar?</h2></div><span className="universe-count">06 CENÁRIOS</span></div><div className="universe-grid">{UNIVERSES.map((world, index) => <button className={`universe-card ${universeId === world.id ? "selected" : ""}`} key={world.id} onClick={() => setUniverseId(world.id)} style={{ "--world-accent": world.accent } as React.CSSProperties}><span className="universe-number">0{index + 1}</span><span className="universe-glyph">{world.id === "dark-fantasy" ? "✦" : world.id === "western" ? "✧" : world.id === "investigacao" ? "⌕" : world.id === "terror" ? "◌" : world.id === "cthulhu" ? "◉" : "⌁"}</span><strong>{world.name}</strong><small>{world.subtitle}</small><span className="universe-check">{universeId === world.id ? <Check size={15} /> : <ChevronRight size={15} />}</span></button>)}</div><section className="chosen-world"><div><span className="eyebrow">{setupUniverse.name.toUpperCase()}</span><h3>{setupUniverse.subtitle}</h3><p>{setupUniverse.description}</p></div><button className="button button-primary" onClick={() => { setOrigin(setupUniverse.origins[0].name); setOccupation(setupUniverse.occupations[0].name); setIsCreating(true); }}>Criar personagem <ChevronRight size={16} /></button></section><section className="existing-campaigns">{campaigns.length > 0 ? <><div className="section-subhead"><h3>Continuar uma campanha</h3><span>{campaigns.length} salva(s) neste navegador</span></div><div className="campaign-list">{campaigns.map((item) => <button className="campaign-row" key={item.id} onClick={() => switchCampaign(item.id)}><span className="world-dot" style={{ background: getUniverse(item.universe).accent }} /><span className="campaign-row-main"><b>{item.name}</b><small>{item.character.name} · {getUniverse(item.universe).name}</small></span><small>{labelDate(item.updatedAt)}</small><ChevronRight size={17} /></button>)}</div></> : <div className="setup-note"><Shield size={15} /> As campanhas são salvas somente neste navegador. Use o backup para transferi-las a outro dispositivo.</div>}</section></> : <section className="character-setup"><button className="text-link back-link" onClick={() => setIsCreating(false)}><ArrowLeft size={14} /> Voltar aos cenários</button><div className="section-heading"><div><span className="eyebrow">{setupUniverse.name.toUpperCase()} · CRIAÇÃO GUIADA</span><h2>Quem vai entrar nessa história?</h2></div></div><form onSubmit={startCampaign} className="setup-form"><div className="form-two"><label className="field-label">Nome do personagem<input className="text-input" value={heroName} onChange={(event) => setHeroName(event.target.value)} placeholder="Como chamam você?" maxLength={60} /></label><label className="field-label">Nome da campanha<input className="text-input" value={campaignName} onChange={(event) => setCampaignName(event.target.value)} placeholder={`Crônicas de ${heroName || "…"}`} maxLength={70} /></label></div><div className="section-subhead"><h3>Origem</h3><span>Escolha uma carta</span></div><div className="choice-grid">{setupUniverse.origins.map((item) => <button type="button" key={item.name} className={`choice-card ${origin === item.name ? "selected" : ""}`} onClick={() => setOrigin(item.name)}><b>{item.name}</b><span>{item.description}</span>{origin === item.name && <Check size={15} />}</button>)}</div><div className="section-subhead"><h3>Ocupação</h3><span>Escolha uma carta</span></div><div className="choice-grid">{setupUniverse.occupations.map((item) => <button type="button" key={item.name} className={`choice-card ${occupation === item.name ? "selected" : ""}`} onClick={() => setOccupation(item.name)}><b>{item.name}</b><span>{item.description}</span>{occupation === item.name && <Check size={15} />}</button>)}</div><div className="section-subhead"><h3>Vantagens</h3><span>Escolha até 2 · {advantages.length}/2</span></div><div className="pill-options">{setupUniverse.advantages.map((item) => <button type="button" key={item} className={`select-pill ${advantages.includes(item) ? "selected" : ""}`} onClick={() => toggleAdvantage(item)}>{advantages.includes(item) && <Check size={13} />}{item}</button>)}</div><div className="section-subhead"><h3>Complicação</h3><span>Opcional · escolha até 1</span></div><div className="pill-options">{setupUniverse.disadvantages.map((item) => <button type="button" key={item} className={`select-pill complication ${disadvantage === item ? "selected" : ""}`} onClick={() => setDisadvantage(disadvantage === item ? "" : item)}>{disadvantage === item && <Check size={13} />}{item}</button>)}</div><div className="setup-summary"><div><span className="eyebrow">PRONTO PARA JOGAR</span><p>{setupUniverse.name} · {origin || "escolha uma origem"} · {occupation || "escolha uma ocupação"}</p></div><button className="button button-primary" type="submit" disabled={!origin || !occupation}>Criar campanha <ChevronRight size={16} /></button></div></form></section>}
      <footer className="app-footer"><span>GRIMÓRIO · JOGO DE TEXTO</span><span>Sem imagens geradas ou áudio.</span></footer>
      {toast && <div className="toast"><Check size={15} /> {toast}</div>}
    </main>
  );
}

function NPCCard({ npc, onDelete, onStatus }: { npc: GameNPC; onDelete: () => void; onStatus: (status: GameNPC["status"]) => void }) {
  return <article className="info-card npc-card"><div className="info-card-top"><select className="npc-status" value={npc.status} onChange={(event) => onStatus(event.target.value as GameNPC["status"])}><option>Conhecido</option><option>Identidade oculta</option><option>Mencionado</option><option>Falecido/Sumido</option></select><button className="delete-small" onClick={onDelete} aria-label="Apagar NPC"><X size={14} /></button></div><h3>{npc.name}</h3><p>{npc.description}</p><small>{npc.role} · Relação: {npc.relation}</small></article>;
}
