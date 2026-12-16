export type Category =
  | 'flagship' | 'racing' | 'action' | 'sandbox' | 'minecraft'
  | 'io' | 'horror' | 'sports' | 'puzzle' | 'retro' | 'strategy';

export type ControlProfile = 'dpad-action' | 'steer-pedals' | 'one-button' | 'aim-drag' | 'direct-touch';

export type Game = {
  id: string;
  title: string;
  category: Category;
  tier: 'flagship' | 'core' | 'filler';
  added: string;
  summary: string;
  tags: string[];
  source: {
    kind: 'open-source' | 'licensed' | 'best-effort';
    url: string;
    license: string;
    authors: string[];
  };
  delivery: 'self-hosted' | 'embed';
  entry: string;
  controls: ControlProfile;
  keys: string;
  score?: { unit: 'pts' | 'm' | 's' | 'level'; higherIsBetter: boolean; max: number; minRunMs: number };
  ram: 'light' | 'medium' | 'heavy';
  popular?: number;
  /** Accent picked from the game's art; the home stage and tiles paint with it. */
  color: string;
};
