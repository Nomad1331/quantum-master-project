import * as THREE from 'three';

export type Tone = 'quantum' | 'thermal' | 'alert';

export interface CamTarget {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
  /** fraction of width the view is nudged left, so the subject sits right of the type column */
  bias: number;
}

export interface ActionSpec {
  id: string;
  label: string;
  kind?: 'primary' | 'default' | 'danger';
  kbd?: string;
  pressed?: boolean;
  disabled?: boolean;
}

export interface SelectorSpec {
  label: string;
  items: { id: string; label: string; sub?: string; active: boolean }[];
}

export interface PanelRow {
  k: string;
  v: string;
  tone?: 'hi' | 'dim' | 'alert';
  /** full-width row: used for strings too long for a label/value pair */
  wide?: boolean;
}

export interface ChartSpec {
  title: string;
  caption: string;
  min: number;
  max: number;
  labels: string[];
  /** the measured path and the ideal one are always both on screen */
  measured: number[];
  ideal: number[];
  active: number;
  activeSeries: 'measured' | 'ideal';
}

export interface TooltipSpec {
  text: string;
  /** client coordinates, so the label sits on the pointer */
  x: number;
  y: number;
}

export interface StationView {
  big?: { value: string; caption: string; tone?: Tone };
  metrics?: { label: string; value: string; tone?: 'hi' | 'dim' }[];
  selector?: SelectorSpec;
  /** a live data block, bottom right: used where a station has text the 3D cannot carry */
  panel?: { title: string; rows: PanelRow[] };
  note?: string;
  /** a benchmark curve, bottom right */
  chart?: ChartSpec;
  /** camera presets inside one station */
  views?: { id: string; label: string; active: boolean }[];
  /** the chip inset readout, drawn as HUD rather than floating in the scene */
  core?: {
    title: string;
    state: string;
    sub: string;
    tone: 'quantum' | 'alert' | 'thermal' | 'dim';
    halo: boolean;
  };
  /** a full-width status strip under the top bar */
  banner?: { text: string; tone?: 'alert' | 'quantum' | 'thermal' };
  /** a label pinned to the pointer */
  tooltip?: TooltipSpec | null;
  actions?: ActionSpec[];
  /** short machine-state string shown in the top bar */
  status?: string;
  tone?: Tone;
}

export interface PointerInfo {
  ndc: THREE.Vector2;
  clientX: number;
  clientY: number;
  shift: boolean;
}

export interface Station {
  readonly id: string;
  readonly group: THREE.Group;
  cam: CamTarget;
  view(): StationView;
  enter?(): void;
  exit?(): void;
  reset?(): void;
  update?(elapsed: number, dt: number): void;
  /** return true to consume the press, which also suppresses orbit-drag */
  pointerDown?(p: PointerInfo): boolean | void;
  pointerMove?(p: PointerInfo): void;
  pointerUp?(p: PointerInfo): void;
  /** a press and release without dragging */
  click?(p: PointerInfo): void;
  wheel?(dy: number): void;
  action?(id: string): void;
  dispose?(): void;
}
