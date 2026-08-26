export interface SocraticHintContext {
  equation: string;
  mode: 'linear' | 'quadratic' | 'change_of_subject';
  targetVariable: string;
  currentState: string;
}

export async function fetchSocraticHint(context: SocraticHintContext): Promise<string> {
  try {
    const res = await fetch('/api/socratic-hint', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(context),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data = await res.json();
    return data.hint || 'Tip: Apply the opposite operation to both sides or cancel zero pairs to isolate the variable.';
  } catch (error) {
    console.error('Failed to fetch hint:', error);
    // Offline / fallback heuristic hint
    if (context.mode === 'linear') {
      return 'Tip: Remove constant unit tiles by adding opposite unit tiles to both sides to form zero pairs.';
    } else if (context.mode === 'quadratic') {
      return 'Tip: Form a solid rectangular grid with x² at the top-left, x tiles along the sides, and unit tiles at the bottom-right.';
    }
    return 'Tip: Balance both sides of the workspace using matching inverse operations.';
  }
}
