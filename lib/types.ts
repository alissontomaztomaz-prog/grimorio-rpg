export type UniverseId =
  | "dark-fantasy"
  | "western"
  | "investigacao"
  | "terror"
  | "cthulhu"
  | "cyberpunk";

export type CampaignTab = "grimorio" | "ficha" | "mundo" | "pistas" | "npcs" | "diario" | "combate";

export interface LogEntry {
  id: string;
  speaker: "player" | "gm" | "system";
  text: string;
  createdAt: string;
  kind?: "scene" | "action" | "off" | "combat";
}

export interface Character {
  name: string;
  origin: string;
  occupation: string;
  attributes: Record<string, number>;
  maxHp: number;
  hp: number;
  maxEnergy: number;
  energy: number;
  level: number;
  xp: number;
  unspentAttributePoints: number;
  currency: number;
  advantages: string[];
  disadvantage: string;
  inventory: string[];
}

export interface GameNPC {
  id: string;
  name: string;
  role: string;
  status: "Conhecido" | "Identidade oculta" | "Mencionado" | "Falecido/Sumido";
  description: string;
  relation: string;
  history: string[];
}

export interface GameItem {
  id: string;
  name: string;
  category: string;
  rarity: "Comum" | "Incomum" | "Raro" | "Épico" | "Lendário";
  description: string;
  identified: boolean;
}

export interface Place {
  id: string;
  name: string;
  status: "Atual" | "Descoberto" | "Rumor";
  description: string;
}

export interface CombatState {
  active: boolean;
  round: number;
  playerPosition: number;
  enemyPosition: number;
  enemyName: string;
  enemyHp: number;
  enemyMaxHp: number;
  allyActive: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  universe: UniverseId;
  createdAt: string;
  updatedAt: string;
  character: Character;
  scene: string;
  log: LogEntry[];
  places: Place[];
  npcs: GameNPC[];
  items: GameItem[];
  journal: string[];
  rumors: string[];
  combat: CombatState;
}
