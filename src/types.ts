export type TileType = 'unit_1' | 'unit_10' | 'var_x' | 'var_x2' | 'container';
export type TileSign = 1 | -1;

export interface TileItem {
  id: string;
  type: TileType;
  sign: TileSign;
  value?: string; // For literal equation variables like 'w', 'h', 'm'
  rotation?: 0 | 90; // For rectangular x-bars in quadratic grids
}

export interface WorkspaceSideState {
  tiles: TileItem[];
  totalValue: number;
}

export interface EquationState {
  rawInput: string;
  canonicalLhs: string;
  canonicalRhs: string;
  targetVariable: string;
  isBalanced: boolean;
  isSolved: boolean;
}

export type TileOrientation = 'horizontal' | 'vertical';

export type WorkspaceZone = 
  | 'explore_canvas'
  | 'eq_left'
  | 'eq_right'
  | 'factor_top'
  | 'factor_left'
  | 'factor_area';

export interface PlacedTile extends TileItem {
  orientation: TileOrientation;
  x: number; // grid or canvas coordinates
  y: number;
  zone: WorkspaceZone;
  isSelected?: boolean;
  isZeroPairWith?: string; // id of paired opposing tile
  animating?: boolean;
  createdAt: number;
}

export type WorkspaceMode = 'explore' | 'equation' | 'factoring' | 'literal' | 'challenges';

export type ColorTheme = 'classic' | 'pastel' | 'high_contrast';

export interface TileThemeConfig {
  x2Pos: string;
  x2Neg: string;
  xPos: string;
  xNeg: string;
  unitPos: string;
  unitNeg: string;
  unit10Pos: string;
  unit10Neg: string;
  containerPos: string;
  containerNeg: string;
  borderPos: string;
  borderNeg: string;
}

export interface PolynomialCounts {
  x2Pos: number;
  x2Neg: number;
  xPos: number;
  xNeg: number;
  unitPos: number;
  unitNeg: number;
  unit10Pos?: number;
  unit10Neg?: number;
  containersPos?: number;
  containersNeg?: number;
}

export interface Challenge {
  id: string;
  category: 'representation' | 'zero_pairs' | 'equations' | 'multiplication' | 'factoring';
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  targetMathLatex: string;
  mode: WorkspaceMode;
  initialTiles?: Partial<PlacedTile>[];
  targetCounts?: Partial<PolynomialCounts>;
  targetEquation?: {
    leftExpression: string;
    rightExpression: string;
    targetXValue: number;
  };
  targetFactors?: {
    top: string;
    left: string;
    expanded: string;
  };
  hint: string;
  stepGuide?: string[];
}
