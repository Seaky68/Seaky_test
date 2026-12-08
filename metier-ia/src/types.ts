export type Humeur = 'content' | 'neutre' | 'triste' | 'surpris' | 'inquiet' | 'fier';
export type Action = 'idle' | 'marche' | 'court' | 'saute' | 'tape' | 'celebre' | 'danse' | 'choque' | 'reflechit' | 'assis_triste'
  | 'telephone' | 'boit' | 'applaudit' | 'salue' | 'pointe' | 'tousse' | 'dort' | 'pleure';

export type Apparence = {
  peau: string;
  cheveux: string;
  haut: string;
  bas: string;
  coiffure: 'court' | 'long' | 'chignon' | 'boucle' | 'chauve' | 'afro' | 'frange' | 'meche' | 'degrade' | 'queue';
  lunettes?: boolean;
  barbe?: boolean;
  tenue?: 'chemise' | 'tshirt' | 'blouse' | 'gilet' | 'tablier' | 'hoodie' | 'costume' | 'pull';
  accessoire?: 'aucun' | 'casquette' | 'bonnet' | 'ecouteurs' | 'boucles';
  chaussures?: string;
  espece?: 'humain' | 'pigeon' | 'chat' | 'chien';
};

export type Carte = {
  titre: string;
  valeur: string;
  note?: string;
  debut: number; // frame absolue
  style?: 'simple' | 'duel';
  gauche?: { label: string; valeur: string };
  droite?: { label: string; valeur: string };
};

export type Scene = {
  debut: number;
  fin: number;
  decor: string;
  nuit?: boolean;
  age?: number;
  compteur?: string; // libellé du compteur (ÂGE, JOUR, HEURE…)
  annee?: string;
  badge?: string; // pastille verte (ex. « 2030 · PROJECTION »)
  etiquette?: string; // pastille rouge (ex. « MÉTIER : COMPTABLE »)
  tableau?: string; // texte sur un écran / tableau du décor
  humeur: Humeur;
  action: Action;
  robot?: 'aucun' | 'aide' | 'menace' | 'remplace';
  collegues?: number;
  carte?: Carte | null;
  succes?: { titre: string; debut: number; echec?: boolean } | null;
  confettis?: boolean;
  bulle?: { texte: string; debut: number } | null;
  objets?: { nom: string; mode: 'main' | 'pose' | 'geant' | 'barre' | 'pluie' | 'orbite' | 'jete'; debut: number; vivant?: boolean }[];
  animal?: { nom: 'pigeon' | 'chat' | 'chien'; humeur?: Humeur; action?: Action } | null;
  effet?: 'aucun' | 'pluie' | 'neige' | 'coeurs' | 'etoiles' | 'fumee' | 'zzz' | 'notes' | 'eclairs';
  camera?: 'normal' | 'zoom_visage' | 'recul' | 'travelling' | 'secousse';
};

export type Mot = { t: string; debut: number; fin: number };

export type Plan = {
  total: number;
  audio: string | null;
  perso: Apparence;
  scenes: Scene[];
  mots: Mot[];
  style3d?: 'jouet' | 'diorama' | 'cel';
};
