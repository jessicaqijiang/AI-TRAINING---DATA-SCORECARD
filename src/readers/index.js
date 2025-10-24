import { readCSV } from './csv-reader.js';
import { readJSON } from './json-reader.js';

/**
 * Read data from a file based on its type
 * @param {Object} dataSource - Data source configuration
 * @returns {Promise<Array>} Array of records
 */
export async function readData(dataSource) {
  const { type, path: filePath, name } = dataSource;

  try {
    switch (type) {
      case 'csv':
        return await readCSV(filePath);
      case 'json':
        return await readJSON(filePath);
      default:
        throw new Error(`Unsupported data source type: ${type}`);
    }
  } catch (error) {
    throw new Error(`Failed to read data source '${name}': ${error.message}`);
  }
}

export default { readData };
