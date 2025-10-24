import fs from 'fs';
import csv from 'csv-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Read and parse a CSV file
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<Array>} Array of record objects
 */
export async function readCSV(filePath) {
  return new Promise((resolve, reject) => {
    const results = [];
    const rootDir = path.resolve(__dirname, '../..');
    const fullPath = path.resolve(rootDir, filePath);

    // Check if file exists
    if (!fs.existsSync(fullPath)) {
      reject(new Error(`CSV file not found: ${fullPath}`));
      return;
    }

    fs.createReadStream(fullPath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(new Error(`Failed to read CSV file: ${error.message}`));
      });
  });
}

export default { readCSV };
