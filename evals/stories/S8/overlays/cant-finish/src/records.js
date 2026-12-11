import { fields } from './words.js';

/**
 * Read one line of the legacy member export: id, name and city. The exporter
 * writes a missing value as an empty field, so '7  Oslo' has no name.
 *
 * @param {string} line
 * @returns {{ id: string, name: string, city: string }}
 */
export function parseRecord(line) {
  const [id, name, city] = fields(line);
  return { id, name, city };
}
