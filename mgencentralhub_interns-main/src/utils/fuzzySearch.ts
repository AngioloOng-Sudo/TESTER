/**
 * Fuzzy search utility for matching search queries against text
 * Supports partial matching, character transposition, and similarity scoring
 */

/**
 * Calculate Levenshtein distance between two strings
 * Used to measure similarity between strings
 */
function levenshteinDistance(str1: string, str2: string): number {
  const len1 = str1.length;
  const len2 = str2.length;
  const matrix: number[][] = [];

  for (let i = 0; i <= len1; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= len2; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[len1][len2];
}

/**
 * Check if query matches text using fuzzy logic
 * Returns true if:
 * 1. Exact substring match
 * 2. All characters of query appear in order in text
 * 3. Levenshtein distance is within threshold
 */
export function fuzzyMatch(text: string, query: string): boolean {
  if (!text || !query) return false;

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();

  // Exact substring match
  if (lowerText.includes(lowerQuery)) {
    return true;
  }

  // Check if all query characters appear in order in text
  let queryIndex = 0;
  for (let i = 0; i < lowerText.length && queryIndex < lowerQuery.length; i++) {
    if (lowerText[i] === lowerQuery[queryIndex]) {
      queryIndex++;
    }
  }
  if (queryIndex === lowerQuery.length) {
    return true;
  }

  // Check individual words in text for similarity
  const words = lowerText.split(/\s+/);
  for (const word of words) {
    // For short queries, be more strict
    if (lowerQuery.length <= 3) {
      if (word.startsWith(lowerQuery)) {
        return true;
      }
    } else {
      // For longer queries, use edit distance
      const distance = levenshteinDistance(word, lowerQuery);
      const threshold = Math.max(1, Math.floor(lowerQuery.length * 0.3)); // Allow 30% error
      if (distance <= threshold) {
        return true;
      }

      // Also check if query is a substring with minor variations
      if (word.length >= lowerQuery.length && distance <= 2) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Search through an array of items using fuzzy matching
 * Searches across multiple fields in each item
 */
export function fuzzySearch<T extends Record<string, any>>(
  items: T[],
  query: string,
  fields: (keyof T)[]
): T[] {
  if (!query || query.trim() === "") {
    return items;
  }

  return items.filter((item) => {
    return fields.some((field) => {
      const value = item[field];
      if (typeof value === "string") {
        return fuzzyMatch(value, query);
      }
      return false;
    });
  });
}

/**
 * Calculate a relevance score for sorting results
 * Higher score = better match
 */
export function calculateRelevanceScore(text: string, query: string): number {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();

  // Exact match gets highest score
  if (lowerText === lowerQuery) return 1000;

  // Starts with query gets high score
  if (lowerText.startsWith(lowerQuery)) return 900;

  // Contains query as substring
  if (lowerText.includes(lowerQuery)) return 800;

  // Calculate based on edit distance
  const distance = levenshteinDistance(lowerText, lowerQuery);
  const maxLength = Math.max(lowerText.length, lowerQuery.length);
  const similarity = 1 - distance / maxLength;

  return similarity * 700;
}

/**
 * Search and sort by relevance
 */
export function fuzzySearchWithScore<T extends Record<string, any>>(
  items: T[],
  query: string,
  fields: (keyof T)[]
): T[] {
  if (!query || query.trim() === "") {
    return items;
  }

  const results = fuzzySearch(items, query, fields);

  // Sort by relevance score
  return results.sort((a, b) => {
    const scoreA = Math.max(
      ...fields.map((field) => {
        const value = a[field];
        return typeof value === "string"
          ? calculateRelevanceScore(value, query)
          : 0;
      })
    );

    const scoreB = Math.max(
      ...fields.map((field) => {
        const value = b[field];
        return typeof value === "string"
          ? calculateRelevanceScore(value, query)
          : 0;
      })
    );

    return scoreB - scoreA;
  });
}
