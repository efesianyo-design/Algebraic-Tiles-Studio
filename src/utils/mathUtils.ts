import {
  PlacedTile,
  TileItem,
  TileThemeConfig,
  ColorTheme,
  PolynomialCounts,
  WorkspaceSideState,
  EquationState,
  TileType,
} from '../types';

export const THEME_CONFIGS: Record<ColorTheme, TileThemeConfig> = {
  classic: {
    x2Pos: 'bg-blue-500 border border-blue-600 text-white shadow-sm',
    x2Neg: 'bg-rose-500 border border-rose-600 text-white shadow-sm',
    xPos: 'bg-emerald-500 border border-emerald-600 text-white shadow-sm',
    xNeg: 'bg-rose-500 border border-rose-600 text-white shadow-sm',
    unitPos: 'bg-amber-400 border border-amber-500 text-slate-900 font-bold shadow-sm',
    unitNeg: 'bg-rose-500 border border-rose-600 text-white shadow-sm',
    unit10Pos: 'bg-amber-500 border border-amber-600 text-slate-950 font-extrabold shadow-sm',
    unit10Neg: 'bg-rose-600 border border-rose-700 text-white shadow-sm',
    containerPos: 'bg-indigo-50 border-2 border-dashed border-indigo-400 text-indigo-900 shadow-sm',
    containerNeg: 'bg-rose-50 border-2 border-dashed border-rose-400 text-rose-900 shadow-sm',
    borderPos: 'border-blue-600',
    borderNeg: 'border-rose-600',
  },
  pastel: {
    x2Pos: 'bg-indigo-500 border border-indigo-600 text-white shadow-sm',
    x2Neg: 'bg-red-400 border border-red-500 text-white shadow-sm',
    xPos: 'bg-teal-500 border border-teal-600 text-white shadow-sm',
    xNeg: 'bg-red-400 border border-red-500 text-white shadow-sm',
    unitPos: 'bg-yellow-300 border border-yellow-400 text-slate-900 font-bold shadow-sm',
    unitNeg: 'bg-red-400 border border-red-500 text-white shadow-sm',
    unit10Pos: 'bg-amber-400 border border-amber-500 text-slate-900 font-bold shadow-sm',
    unit10Neg: 'bg-red-500 border border-red-600 text-white shadow-sm',
    containerPos: 'bg-teal-50 border-2 border-dashed border-teal-400 text-teal-900 shadow-sm',
    containerNeg: 'bg-red-50 border-2 border-dashed border-red-400 text-red-900 shadow-sm',
    borderPos: 'border-indigo-600',
    borderNeg: 'border-red-500',
  },
  high_contrast: {
    x2Pos: 'bg-blue-700 border-2 border-blue-900 text-white shadow-sm font-bold',
    x2Neg: 'bg-rose-700 border-2 border-rose-900 text-white shadow-sm font-bold',
    xPos: 'bg-emerald-600 border-2 border-emerald-900 text-white shadow-sm font-bold',
    xNeg: 'bg-rose-700 border-2 border-rose-900 text-white shadow-sm font-bold',
    unitPos: 'bg-amber-300 border-2 border-amber-600 text-slate-950 shadow-sm font-extrabold',
    unitNeg: 'bg-rose-700 border-2 border-rose-900 text-white shadow-sm font-bold',
    unit10Pos: 'bg-amber-500 border-2 border-amber-800 text-slate-950 shadow-sm font-extrabold',
    unit10Neg: 'bg-rose-800 border-2 border-rose-950 text-white shadow-sm font-bold',
    containerPos: 'bg-indigo-100 border-2 border-indigo-700 text-indigo-950 shadow-sm font-bold',
    containerNeg: 'bg-rose-100 border-2 border-rose-700 text-rose-950 shadow-sm font-bold',
    borderPos: 'border-blue-900',
    borderNeg: 'border-rose-900',
  },
};

export function getTileTypeCategory(type: TileType): 'x2' | 'x' | 'unit' | 'unit10' | 'container' {
  if (type === 'var_x2') return 'x2';
  if (type === 'var_x') return 'x';
  if (type === 'unit_10') return 'unit10';
  if (type === 'container') return 'container';
  return 'unit';
}

export function getCounts(tiles: TileItem[]): PolynomialCounts {
  const counts: PolynomialCounts = {
    x2Pos: 0,
    x2Neg: 0,
    xPos: 0,
    xNeg: 0,
    unitPos: 0,
    unitNeg: 0,
    unit10Pos: 0,
    unit10Neg: 0,
    containersPos: 0,
    containersNeg: 0,
  };

  tiles.forEach((tile) => {
    if (tile.type === 'var_x2') {
      if (tile.sign > 0) counts.x2Pos++;
      else counts.x2Neg++;
    } else if (tile.type === 'var_x') {
      if (tile.sign > 0) counts.xPos++;
      else counts.xNeg++;
    } else if (tile.type === 'unit_1') {
      if (tile.sign > 0) counts.unitPos++;
      else counts.unitNeg++;
    } else if (tile.type === 'unit_10') {
      if (tile.sign > 0) {
        counts.unit10Pos = (counts.unit10Pos || 0) + 1;
        counts.unitPos += 10;
      } else {
        counts.unit10Neg = (counts.unit10Neg || 0) + 1;
        counts.unitNeg += 10;
      }
    } else if (tile.type === 'container') {
      if (tile.sign > 0) {
        counts.containersPos = (counts.containersPos || 0) + 1;
      } else {
        counts.containersNeg = (counts.containersNeg || 0) + 1;
      }
    }
  });

  return counts;
}

export function calculateWorkspaceSideState(tiles: TileItem[], varValue: number = 0): WorkspaceSideState {
  let totalValue = 0;
  tiles.forEach((tile) => {
    let tileVal = 0;
    if (tile.type === 'unit_1') {
      tileVal = 1;
    } else if (tile.type === 'unit_10') {
      tileVal = 10;
    } else if (tile.type === 'var_x') {
      tileVal = varValue;
    } else if (tile.type === 'var_x2') {
      tileVal = varValue * varValue;
    } else if (tile.type === 'container') {
      tileVal = 0;
    }
    totalValue += tile.sign * tileVal;
  });

  return {
    tiles,
    totalValue,
  };
}

export function formatPolynomialLatex(
  counts: PolynomialCounts,
  varName: string = 'x'
): {
  expandedLatex: string;
  simplifiedLatex: string;
  netX2: number;
  netX: number;
  netUnit: number;
} {
  const netX2 = counts.x2Pos - counts.x2Neg;
  const netX = counts.xPos - counts.xNeg;
  const netUnit = counts.unitPos - counts.unitNeg;

  const v2 = `${varName}^2`;
  const v = varName;

  // Build expanded string (terms grouped by tile)
  const expandedTerms: string[] = [];
  for (let i = 0; i < counts.x2Pos; i++) expandedTerms.push(v2);
  for (let i = 0; i < counts.x2Neg; i++) expandedTerms.push(`-${v2}`);
  for (let i = 0; i < counts.xPos; i++) expandedTerms.push(v);
  for (let i = 0; i < counts.xNeg; i++) expandedTerms.push(`-${v}`);
  for (let i = 0; i < (counts.unit10Pos || 0); i++) expandedTerms.push('10');
  for (let i = 0; i < (counts.unit10Neg || 0); i++) expandedTerms.push('-10');
  
  // Single units remaining (excluding ten-rods)
  const soloUnitsPos = counts.unitPos - (counts.unit10Pos || 0) * 10;
  const soloUnitsNeg = counts.unitNeg - (counts.unit10Neg || 0) * 10;
  for (let i = 0; i < soloUnitsPos; i++) expandedTerms.push('1');
  for (let i = 0; i < soloUnitsNeg; i++) expandedTerms.push('-1');

  let expandedLatex = '0';
  if (expandedTerms.length > 0) {
    expandedLatex = expandedTerms[0];
    for (let i = 1; i < expandedTerms.length; i++) {
      const term = expandedTerms[i];
      if (term.startsWith('-')) {
        expandedLatex += ' - ' + term.slice(1);
      } else {
        expandedLatex += ' + ' + term;
      }
    }
  }

  // Build simplified standard form: a*x^2 + b*x + c
  const simpTerms: string[] = [];

  if (netX2 !== 0) {
    if (netX2 === 1) simpTerms.push(v2);
    else if (netX2 === -1) simpTerms.push(`-${v2}`);
    else simpTerms.push(`${netX2}${v2}`);
  }

  if (netX !== 0) {
    if (netX === 1) simpTerms.push(simpTerms.length === 0 ? v : `+ ${v}`);
    else if (netX === -1) simpTerms.push(`- ${v}`);
    else if (netX > 0) simpTerms.push(simpTerms.length === 0 ? `${netX}${v}` : `+ ${netX}${v}`);
    else simpTerms.push(`- ${Math.abs(netX)}${v}`);
  }

  if (netUnit !== 0) {
    if (netUnit > 0) simpTerms.push(simpTerms.length === 0 ? `${netUnit}` : `+ ${netUnit}`);
    else simpTerms.push(`- ${Math.abs(netUnit)}`);
  }

  const simplifiedLatex = simpTerms.length === 0 ? '0' : simpTerms.join(' ');

  return {
    expandedLatex,
    simplifiedLatex,
    netX2,
    netX,
    netUnit,
  };
}

export function findZeroPairs(tiles: PlacedTile[]): [string, string][] {
  const pairs: [string, string][] = [];
  const matched = new Set<string>();

  const types: TileType[] = ['var_x2', 'var_x', 'unit_1', 'unit_10', 'container'];

  types.forEach((type) => {
    const posTiles = tiles.filter((t) => t.type === type && t.sign > 0 && !matched.has(t.id));
    const negTiles = tiles.filter((t) => t.type === type && t.sign < 0 && !matched.has(t.id));

    const minCount = Math.min(posTiles.length, negTiles.length);
    for (let i = 0; i < minCount; i++) {
      const p = posTiles[i];
      const n = negTiles[i];
      pairs.push([p.id, n.id]);
      matched.add(p.id);
      matched.add(n.id);
    }
  });

  return pairs;
}

export function getFactorPolynomialLatex(
  tiles: PlacedTile[],
  varName: string = 'x'
): {
  latex: string;
  netX: number;
  netUnit: number;
} {
  const counts = getCounts(tiles);
  const netX = counts.xPos - counts.xNeg;
  const netUnit = counts.unitPos - counts.unitNeg;

  const parts: string[] = [];
  if (netX !== 0) {
    if (netX === 1) parts.push(varName);
    else if (netX === -1) parts.push(`-${varName}`);
    else parts.push(`${netX}${varName}`);
  }

  if (netUnit !== 0) {
    if (netUnit > 0) parts.push(parts.length === 0 ? `${netUnit}` : `+ ${netUnit}`);
    else parts.push(`- ${Math.abs(netUnit)}`);
  }

  const latex = parts.length === 0 ? '0' : parts.join(' ');
  return { latex, netX, netUnit };
}

export function computeEquationState(
  leftTiles: PlacedTile[],
  rightTiles: PlacedTile[],
  rawInput: string = '',
  targetVariable: string = 'x'
): EquationState {
  const leftCounts = getCounts(leftTiles);
  const rightCounts = getCounts(rightTiles);

  const leftInfo = formatPolynomialLatex(leftCounts, targetVariable);
  const rightInfo = formatPolynomialLatex(rightCounts, targetVariable);

  const netLeftX = leftInfo.netX;
  const netLeftUnit = leftInfo.netUnit;
  const netRightX = rightInfo.netX;
  const netRightUnit = rightInfo.netUnit;

  // Check if solved (1*x on left & 0 x on right, or vice versa, with pure integer value)
  let isSolved = false;
  if (netLeftX === 1 && netLeftUnit === 0 && netRightX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0) {
    isSolved = true;
  } else if (netRightX === 1 && netRightUnit === 0 && netLeftX === 0 && leftInfo.netX2 === 0 && rightInfo.netX2 === 0) {
    isSolved = true;
  }

  // Canonical representation
  const canonicalLhs = leftInfo.simplifiedLatex;
  const canonicalRhs = rightInfo.simplifiedLatex;

  return {
    rawInput: rawInput || `${canonicalLhs} = ${canonicalRhs}`,
    canonicalLhs,
    canonicalRhs,
    targetVariable,
    isBalanced: true, // Both pans on the scale represent current equation balance
    isSolved,
  };
}

export function parseExpressionToCounts(input: string): PolynomialCounts | null {
  try {
    let clean = input.replace(/\s+/g, '').toLowerCase();
    if (!clean) return null;

    clean = clean.replace(/--/g, '+').replace(/\+-/g, '-');
    if (!clean.startsWith('+') && !clean.startsWith('-')) {
      clean = '+' + clean;
    }

    const termRegex = /([+-])([0-9]*\.?[0-9]*)([a-z]\^2|[a-z]2|[a-z]|)/g;
    let match: RegExpExecArray | null;

    let x2 = 0;
    let x = 0;
    let unit = 0;

    let matchedAny = false;

    while ((match = termRegex.exec(clean)) !== null) {
      if (match[0] === '') break;
      matchedAny = true;
      const sign = match[1] === '-' ? -1 : 1;
      const numStr = match[2];
      const varPart = match[3];

      let coeff = 1;
      if (numStr !== '') {
        coeff = parseFloat(numStr);
      } else if (varPart === '') {
        continue;
      }

      const val = sign * coeff;

      if (varPart.includes('^2') || varPart.endsWith('2')) {
        x2 += val;
      } else if (varPart.length >= 1) {
        x += val;
      } else if (varPart === '') {
        unit += val;
      }
    }

    if (!matchedAny) return null;

    return {
      x2Pos: x2 > 0 ? Math.round(x2) : 0,
      x2Neg: x2 < 0 ? Math.round(Math.abs(x2)) : 0,
      xPos: x > 0 ? Math.round(x) : 0,
      xNeg: x < 0 ? Math.round(Math.abs(x)) : 0,
      unitPos: unit > 0 ? Math.round(unit) : 0,
      unitNeg: unit < 0 ? Math.round(Math.abs(unit)) : 0,
    };
  } catch {
    return null;
  }
}
