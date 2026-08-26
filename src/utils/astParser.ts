import { parse, MathNode, SymbolNode, ConstantNode, OperatorNode, ParenthesisNode } from 'mathjs';
import { TileType, TileSign, PlacedTile } from '../types';

export interface EquationASTValidationResult {
  isValid: boolean;
  lhsRaw: string;
  rhsRaw: string;
  lhsLatex: string;
  rhsLatex: string;
  astNodesCount: number;
  variableName: string;
  lhsCounts: { x2: number; x: number; unit: number };
  rhsCounts: { x2: number; x: number; unit: number };
  error?: string;
}

/**
 * Extracts polynomial coefficients (x^2, x, 1) from a mathjs AST node recursively.
 */
function extractCoefficientsFromNode(
  node: MathNode,
  targetVar: string = 'x',
  signMultiplier: number = 1
): { x2: number; x: number; unit: number } {
  const counts = { x2: 0, x: 0, unit: 0 };

  if (node.type === 'ParenthesisNode') {
    const pNode = node as ParenthesisNode;
    const inner = extractCoefficientsFromNode(pNode.content, targetVar, signMultiplier);
    counts.x2 += inner.x2;
    counts.x += inner.x;
    counts.unit += inner.unit;
    return counts;
  }

  if (node.type === 'ConstantNode') {
    const cNode = node as ConstantNode;
    counts.unit += signMultiplier * Number(cNode.value);
    return counts;
  }

  if (node.type === 'SymbolNode') {
    const sNode = node as SymbolNode;
    if (sNode.name.toLowerCase() === targetVar.toLowerCase()) {
      counts.x += signMultiplier * 1;
    } else {
      // Unknown symbol treated as variable
      counts.x += signMultiplier * 1;
    }
    return counts;
  }

  if (node.type === 'OperatorNode') {
    const opNode = node as OperatorNode;

    // Unary minus (e.g. -x, -5)
    if (opNode.isUnary() && opNode.op === '-') {
      const inner = extractCoefficientsFromNode(opNode.args[0], targetVar, -signMultiplier);
      counts.x2 += inner.x2;
      counts.x += inner.x;
      counts.unit += inner.unit;
      return counts;
    }

    // Binary Addition (+)
    if (opNode.op === '+') {
      opNode.args.forEach((arg) => {
        const inner = extractCoefficientsFromNode(arg, targetVar, signMultiplier);
        counts.x2 += inner.x2;
        counts.x += inner.x;
        counts.unit += inner.unit;
      });
      return counts;
    }

    // Binary Subtraction (-)
    if (opNode.op === '-') {
      const left = extractCoefficientsFromNode(opNode.args[0], targetVar, signMultiplier);
      const right = extractCoefficientsFromNode(opNode.args[1], targetVar, -signMultiplier);
      counts.x2 += left.x2 + right.x2;
      counts.x += left.x + right.x;
      counts.unit += left.unit + right.unit;
      return counts;
    }

    // Multiplication (e.g. 3 * x, 2(x + 4), 3x)
    if (opNode.op === '*' || opNode.op === '') {
      let multiplier = 1;
      let varDegree = 0;
      let hasComplexArg = false;

      // Check for constant multiplier with parenthesis e.g. 3 * (x + 2)
      for (const arg of opNode.args) {
        if (arg.type === 'ConstantNode') {
          multiplier *= Number((arg as ConstantNode).value);
        } else if (arg.type === 'SymbolNode') {
          varDegree += 1;
        } else if (arg.type === 'ParenthesisNode') {
          hasComplexArg = true;
          const inner = extractCoefficientsFromNode((arg as ParenthesisNode).content, targetVar, 1);
          // Distribute
          counts.x2 += signMultiplier * multiplier * inner.x2;
          counts.x += signMultiplier * multiplier * inner.x;
          counts.unit += signMultiplier * multiplier * inner.unit;
        }
      }

      if (!hasComplexArg) {
        if (varDegree === 2) {
          counts.x2 += signMultiplier * multiplier;
        } else if (varDegree === 1) {
          counts.x += signMultiplier * multiplier;
        } else if (varDegree === 0) {
          counts.unit += signMultiplier * multiplier;
        }
      }
      return counts;
    }

    // Power (e.g. x^2)
    if (opNode.op === '^') {
      const base = opNode.args[0];
      const exponent = opNode.args[1];
      if (base.type === 'SymbolNode' && exponent.type === 'ConstantNode') {
        const expVal = Number((exponent as ConstantNode).value);
        if (expVal === 2) {
          counts.x2 += signMultiplier * 1;
        } else if (expVal === 1) {
          counts.x += signMultiplier * 1;
        }
      }
      return counts;
    }
  }

  return counts;
}

/**
 * Validates and parses an equation string using MathJS AST.
 */
export function validateAndParseEquationAST(
  rawEquation: string,
  defaultVar: string = 'x'
): EquationASTValidationResult {
  const trimmed = rawEquation.trim();

  if (!trimmed.includes('=')) {
    return {
      isValid: false,
      lhsRaw: trimmed,
      rhsRaw: '',
      lhsLatex: '',
      rhsLatex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      lhsCounts: { x2: 0, x: 0, unit: 0 },
      rhsCounts: { x2: 0, x: 0, unit: 0 },
      error: "Equation must include an equals sign '=' (e.g., '3x + 5 = 20')",
    };
  }

  const parts = trimmed.split('=');
  if (parts.length > 2) {
    return {
      isValid: false,
      lhsRaw: parts[0],
      rhsRaw: parts.slice(1).join('='),
      lhsLatex: '',
      rhsLatex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      lhsCounts: { x2: 0, x: 0, unit: 0 },
      rhsCounts: { x2: 0, x: 0, unit: 0 },
      error: "Multiple equals signs detected. Enter a single equation.",
    };
  }

  const lhsStr = parts[0].trim();
  const rhsStr = parts[1].trim();

  if (!lhsStr || !rhsStr) {
    return {
      isValid: false,
      lhsRaw: lhsStr,
      rhsRaw: rhsStr,
      lhsLatex: '',
      rhsLatex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      lhsCounts: { x2: 0, x: 0, unit: 0 },
      rhsCounts: { x2: 0, x: 0, unit: 0 },
      error: "Both left and right sides of the equation must have terms.",
    };
  }

  try {
    // MathJS parse converts implicit multiplication like 3x or 2(x+1) into AST OperatorNodes
    const lhsAST = parse(lhsStr);
    const rhsAST = parse(rhsStr);

    let nodesCount = 0;
    lhsAST.traverse(() => {
      nodesCount++;
    });
    rhsAST.traverse(() => {
      nodesCount++;
    });

    // Detect primary variable
    let detectedVar = defaultVar;
    lhsAST.traverse((node) => {
      if (node.type === 'SymbolNode') detectedVar = (node as SymbolNode).name;
    });
    if (detectedVar === defaultVar) {
      rhsAST.traverse((node) => {
        if (node.type === 'SymbolNode') detectedVar = (node as SymbolNode).name;
      });
    }

    const lhsCounts = extractCoefficientsFromNode(lhsAST, detectedVar);
    const rhsCounts = extractCoefficientsFromNode(rhsAST, detectedVar);

    return {
      isValid: true,
      lhsRaw: lhsStr,
      rhsRaw: rhsStr,
      lhsLatex: lhsAST.toTex(),
      rhsLatex: rhsAST.toTex(),
      astNodesCount: nodesCount,
      variableName: detectedVar,
      lhsCounts,
      rhsCounts,
    };
  } catch (err: unknown) {
    return {
      isValid: false,
      lhsRaw: lhsStr,
      rhsRaw: rhsStr,
      lhsLatex: '',
      rhsLatex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      lhsCounts: { x2: 0, x: 0, unit: 0 },
      rhsCounts: { x2: 0, x: 0, unit: 0 },
      error: err instanceof Error ? `AST Syntax Error: ${err.message}` : 'Invalid algebraic syntax',
    };
  }
}

/**
 * Spawns PlacedTile arrays for the left and right pans from parsed AST counts.
 */
export function generateTilesFromAST(
  astResult: EquationASTValidationResult
): { leftTiles: PlacedTile[]; rightTiles: PlacedTile[] } {
  const leftTiles: PlacedTile[] = [];
  const rightTiles: PlacedTile[] = [];

  const spawnTilesForSide = (
    counts: { x2: number; x: number; unit: number },
    zone: 'eq_left' | 'eq_right',
    targetArr: PlacedTile[]
  ) => {
    let idx = 0;

    // x^2 tiles
    const x2Pos = counts.x2 > 0 ? counts.x2 : 0;
    const x2Neg = counts.x2 < 0 ? Math.abs(counts.x2) : 0;
    for (let i = 0; i < x2Pos; i++) {
      targetArr.push({
        id: `${zone}_x2_p_${idx++}_${Date.now()}`,
        type: 'var_x2',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 30 + (idx % 3) * 82,
        y: 35 + Math.floor(idx / 3) * 82,
        zone,
        value: astResult.variableName,
        createdAt: Date.now() + idx,
      });
    }
    for (let i = 0; i < x2Neg; i++) {
      targetArr.push({
        id: `${zone}_x2_n_${idx++}_${Date.now()}`,
        type: 'var_x2',
        sign: -1,
        orientation: 'horizontal',
        rotation: 0,
        x: 30 + (idx % 3) * 82,
        y: 35 + Math.floor(idx / 3) * 82,
        zone,
        value: astResult.variableName,
        createdAt: Date.now() + idx,
      });
    }

    // x tiles
    const xPos = counts.x > 0 ? counts.x : 0;
    const xNeg = counts.x < 0 ? Math.abs(counts.x) : 0;
    for (let i = 0; i < xPos; i++) {
      targetArr.push({
        id: `${zone}_x_p_${idx++}_${Date.now()}`,
        type: 'var_x',
        sign: 1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (idx % 4) * 32,
        y: 40 + Math.floor(idx / 4) * 85,
        zone,
        value: astResult.variableName,
        createdAt: Date.now() + idx,
      });
    }
    for (let i = 0; i < xNeg; i++) {
      targetArr.push({
        id: `${zone}_x_n_${idx++}_${Date.now()}`,
        type: 'var_x',
        sign: -1,
        orientation: 'vertical',
        rotation: 90,
        x: 30 + (idx % 4) * 32,
        y: 40 + Math.floor(idx / 4) * 85,
        zone,
        value: astResult.variableName,
        createdAt: Date.now() + idx,
      });
    }

    // Unit tiles
    const uPos = counts.unit > 0 ? counts.unit : 0;
    const uNeg = counts.unit < 0 ? Math.abs(counts.unit) : 0;
    for (let i = 0; i < uPos; i++) {
      targetArr.push({
        id: `${zone}_u_p_${idx++}_${Date.now()}`,
        type: 'unit_1',
        sign: 1,
        orientation: 'horizontal',
        rotation: 0,
        x: 35 + (idx % 5) * 32,
        y: 50 + Math.floor(idx / 5) * 32,
        zone,
        createdAt: Date.now() + idx,
      });
    }
    for (let i = 0; i < uNeg; i++) {
      targetArr.push({
        id: `${zone}_u_n_${idx++}_${Date.now()}`,
        type: 'unit_1',
        sign: -1,
        orientation: 'horizontal',
        rotation: 0,
        x: 35 + (idx % 5) * 32,
        y: 50 + Math.floor(idx / 5) * 32,
        zone,
        createdAt: Date.now() + idx,
      });
    }
  };

  spawnTilesForSide(astResult.lhsCounts, 'eq_left', leftTiles);
  spawnTilesForSide(astResult.rhsCounts, 'eq_right', rightTiles);

  return { leftTiles, rightTiles };
}

export interface ExpressionASTValidationResult {
  isValid: boolean;
  raw: string;
  latex: string;
  astNodesCount: number;
  variableName: string;
  counts: { x2: number; x: number; unit: number };
  error?: string;
}

/**
 * Validates and parses an algebraic expression string (e.g. 2x^2 + 3x - 5, (2x+1) + (x-3)).
 */
export function validateAndParseExpressionAST(
  rawExpression: string,
  defaultVar: string = 'x'
): ExpressionASTValidationResult {
  const trimmed = rawExpression.trim();

  if (!trimmed) {
    return {
      isValid: false,
      raw: '',
      latex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      counts: { x2: 0, x: 0, unit: 0 },
      error: 'Please enter an algebraic expression (e.g. 2x^2 + 3x - 4)',
    };
  }

  if (trimmed.includes('=')) {
    return {
      isValid: false,
      raw: trimmed,
      latex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      counts: { x2: 0, x: 0, unit: 0 },
      error: "Equations with '=' belong in the Linear Equations tab. Enter an expression here.",
    };
  }

  try {
    const exprAST = parse(trimmed);

    let nodesCount = 0;
    exprAST.traverse(() => {
      nodesCount++;
    });

    let detectedVar = defaultVar;
    exprAST.traverse((node) => {
      if (node.type === 'SymbolNode') detectedVar = (node as SymbolNode).name;
    });

    const counts = extractCoefficientsFromNode(exprAST, detectedVar);

    return {
      isValid: true,
      raw: trimmed,
      latex: exprAST.toTex(),
      astNodesCount: nodesCount,
      variableName: detectedVar,
      counts,
    };
  } catch (err: unknown) {
    return {
      isValid: false,
      raw: trimmed,
      latex: '',
      astNodesCount: 0,
      variableName: defaultVar,
      counts: { x2: 0, x: 0, unit: 0 },
      error: err instanceof Error ? `Syntax Error: ${err.message}` : 'Invalid algebraic expression',
    };
  }
}

/**
 * Spawns PlacedTiles on the explore canvas from parsed Expression counts.
 */
export function generateTilesFromExpressionAST(
  astResult: ExpressionASTValidationResult,
  zone: 'explore_canvas' = 'explore_canvas'
): PlacedTile[] {
  const tiles: PlacedTile[] = [];
  let idx = 0;
  const counts = astResult.counts;

  // x^2 tiles
  const x2Pos = counts.x2 > 0 ? counts.x2 : 0;
  const x2Neg = counts.x2 < 0 ? Math.abs(counts.x2) : 0;
  for (let i = 0; i < x2Pos; i++) {
    tiles.push({
      id: `${zone}_x2_p_${idx++}_${Date.now()}`,
      type: 'var_x2',
      sign: 1,
      orientation: 'horizontal',
      rotation: 0,
      x: 40 + (idx % 3) * 88,
      y: 40 + Math.floor(idx / 3) * 88,
      zone,
      value: astResult.variableName,
      createdAt: Date.now() + idx,
    });
  }
  for (let i = 0; i < x2Neg; i++) {
    tiles.push({
      id: `${zone}_x2_n_${idx++}_${Date.now()}`,
      type: 'var_x2',
      sign: -1,
      orientation: 'horizontal',
      rotation: 0,
      x: 40 + (idx % 3) * 88,
      y: 40 + Math.floor(idx / 3) * 88,
      zone,
      value: astResult.variableName,
      createdAt: Date.now() + idx,
    });
  }

  // x tiles
  const xPos = counts.x > 0 ? counts.x : 0;
  const xNeg = counts.x < 0 ? Math.abs(counts.x) : 0;
  for (let i = 0; i < xPos; i++) {
    tiles.push({
      id: `${zone}_x_p_${idx++}_${Date.now()}`,
      type: 'var_x',
      sign: 1,
      orientation: 'vertical',
      rotation: 90,
      x: 320 + (i % 4) * 36,
      y: 40 + Math.floor(i / 4) * 88,
      zone,
      value: astResult.variableName,
      createdAt: Date.now() + idx,
    });
  }
  for (let i = 0; i < xNeg; i++) {
    tiles.push({
      id: `${zone}_x_n_${idx++}_${Date.now()}`,
      type: 'var_x',
      sign: -1,
      orientation: 'vertical',
      rotation: 90,
      x: 320 + (i % 4) * 36,
      y: 40 + Math.floor(i / 4) * 88,
      zone,
      value: astResult.variableName,
      createdAt: Date.now() + idx,
    });
  }

  // Unit tiles
  const uPos = counts.unit > 0 ? counts.unit : 0;
  const uNeg = counts.unit < 0 ? Math.abs(counts.unit) : 0;
  for (let i = 0; i < uPos; i++) {
    tiles.push({
      id: `${zone}_u_p_${idx++}_${Date.now()}`,
      type: 'unit_1',
      sign: 1,
      orientation: 'horizontal',
      rotation: 0,
      x: 480 + (i % 5) * 36,
      y: 40 + Math.floor(i / 5) * 36,
      zone,
      createdAt: Date.now() + idx,
    });
  }
  for (let i = 0; i < uNeg; i++) {
    tiles.push({
      id: `${zone}_u_n_${idx++}_${Date.now()}`,
      type: 'unit_1',
      sign: -1,
      orientation: 'horizontal',
      rotation: 0,
      x: 480 + (i % 5) * 36,
      y: 40 + Math.floor(i / 5) * 36,
      zone,
      createdAt: Date.now() + idx,
    });
  }

  return tiles;
}

export interface FactoringASTValidationResult {
  isValid: boolean;
  raw: string;
  latex: string;
  a: number;
  b: number;
  c: number;
  factors?: {
    top: { x: number; unit: number };
    left: { x: number; unit: number };
  };
  isFactorable: boolean;
  error?: string;
}

/**
 * Validates and parses factoring expressions (either trinomial ax^2+bx+c or binomial product (ax+b)(cx+d)).
 */
export function validateAndParseFactoringAST(raw: string): FactoringASTValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      isValid: false,
      raw: '',
      latex: '',
      a: 0,
      b: 0,
      c: 0,
      isFactorable: false,
      error: 'Enter a quadratic trinomial (e.g. x^2 + 5x + 6) or factors (e.g. (x+2)(x+3))',
    };
  }

  try {
    const parsed = parse(trimmed);
    const counts = extractCoefficientsFromNode(parsed, 'x');

    const a = counts.x2;
    const b = counts.x;
    const c = counts.unit;

    if (a === 0 && b === 0 && c === 0) {
      return {
        isValid: false,
        raw: trimmed,
        latex: '',
        a: 0,
        b: 0,
        c: 0,
        isFactorable: false,
        error: 'Quadratic expression has zero terms.',
      };
    }

    // Try factoring if a = 1
    let factors: { top: { x: number; unit: number }; left: { x: number; unit: number } } | undefined;
    let isFactorable = false;

    if (a === 1) {
      // Find integers p, q such that p*q = c and p+q = b
      for (let p = -Math.abs(c || 20); p <= Math.abs(c || 20); p++) {
        if (p === 0 && c !== 0) continue;
        const q = b - p;
        if (p * q === c) {
          factors = {
            top: { x: 1, unit: p },
            left: { x: 1, unit: q },
          };
          isFactorable = true;
          break;
        }
      }
    } else if (a > 1) {
      // Simple search for 2x^2 or 3x^2
      for (let a1 = 1; a1 <= a; a1++) {
        if (a % a1 === 0) {
          const a2 = a / a1;
          for (let u1 = -Math.abs(c || 20); u1 <= Math.abs(c || 20); u1++) {
            if (u1 === 0 && c !== 0) continue;
            if (c % u1 === 0 || (c === 0 && u1 === 0)) {
              const u2 = u1 !== 0 ? c / u1 : (b === 0 ? 0 : b);
              if (a1 * u2 + a2 * u1 === b && u1 * u2 === c) {
                factors = {
                  top: { x: a1, unit: u1 },
                  left: { x: a2, unit: u2 },
                };
                isFactorable = true;
                break;
              }
            }
          }
          if (isFactorable) break;
        }
      }
    }

    return {
      isValid: true,
      raw: trimmed,
      latex: parsed.toTex(),
      a,
      b,
      c,
      factors,
      isFactorable,
    };
  } catch (err: unknown) {
    return {
      isValid: false,
      raw: trimmed,
      latex: '',
      a: 0,
      b: 0,
      c: 0,
      isFactorable: false,
      error: err instanceof Error ? `Syntax Error: ${err.message}` : 'Invalid quadratic expression',
    };
  }
}
