/**
 * Shared string utilities.
 */

export const levenshteinDistance = (a: string, b: string): number => {
  const al = a.toLowerCase();
  const bl = b.toLowerCase();
  const matrix: number[][] = [];

  for (let i = 0; i <= bl.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= al.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= bl.length; i++) {
    for (let j = 1; j <= al.length; j++) {
      if (bl.charAt(i - 1) === al.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[bl.length][al.length];
};
