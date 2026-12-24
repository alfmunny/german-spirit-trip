// Content model (read-only, ships with the app). See the tech design doc.
export type LonLat = [number, number];
export interface Bi { zh: string; de: string }

export type FeatureKind = 'state' | 'river' | 'mountain' | 'city' | 'poi' | 'peak';

export interface StateInfo {
  id: string;            // 'bw'
  name: Bi;
  capital: string;       // city feature id
  labelAt?: LonLat;      // where to put the state name (avoids city labels)
  color: number;         // fill colour on the map
  crest: {
    colors: [string, string];  // simplified shield colours (field, charge)
    symbol: string;            // placeholder glyph until real crest art exists
    story: Bi;
  };
}

export interface City {
  id: string; name: Bi; at: LonLat;
  rank: 1 | 2 | 3;        // 1 = main stop, 2 = state capital / big city, 3 = small town
  labelSide?: 'left' | 'right';
  state: string;
  facts?: Bi;
}

export interface Poi {
  id: string; name: Bi; at: LonLat; icon: string;
  optional: boolean;      // optional stop: grey until checked in
  facts: Bi;
  minZoom?: number;
}

export interface Mountain {
  id: string; name: Bi; ridge: LonLat[]; facts: Bi;
  peak?: { name: Bi; at: LonLat; height: number };
}

export interface RiverInfo { id: string; facts: Bi }

export interface NarrationCue {
  at: number;            // 0..1 position along the leg where the broom should be
  text: Bi;
  highlight: string[];   // feature ids, e.g. 'river:donau', 'city:ulm', 'state:bw'
  focus?: string;        // optional feature id to pan the camera to instead of the broom
}

export interface Leg {
  id: string; chapter: number; title: Bi;
  from: string; to: string;
  path: LonLat[];
  cues: NarrationCue[];
  finale: Bi;            // shown when the leg ends (page found)
  noPage?: true;         // a travel leg: the page comes later from clues/quiz, not from finishing it
}
