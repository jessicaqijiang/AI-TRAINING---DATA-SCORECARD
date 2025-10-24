import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Read and parse a JSON file
 * @param {string} filePath - Path to JSON file
 * @returns {Promise<Array>} Array of record objects
 */
export async function readJSON(filePath) {
  try {
    const rootDir = path.resolve(__dirname, '../..');
    const fullPath = path.resolve(rootDir, filePath);

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      throw new Error(`JSON file not found: ${fullPath}`);
    }

    // Read file contents
    const fileContents = fs.readFileSync(fullPath, 'utf8');

    // Parse JSON
    const data = JSON.parse(fileContents);

    // Ensure data is an array
    if (!Array.isArray(data)) {
      throw new Error('JSON file must contain an array of objects');
    }

    return data;
  } catch (error) {
    throw new Error(`Failed to read JSON file: ${error.message}`);
  }
}

export default { readJSON };
