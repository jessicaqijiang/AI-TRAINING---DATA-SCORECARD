import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load and parse the config.yaml file
 * @param {string} configPath - Path to config file (defaults to ./config.yaml)
 * @returns {Object} Parsed configuration object
 */
export function loadConfig(configPath = './config.yaml') {
  try {
    // Resolve path relative to project root
    const rootDir = path.resolve(__dirname, '../..');
    const fullPath = path.resolve(rootDir, configPath);

    // Read the YAML file
    const fileContents = fs.readFileSync(fullPath, 'utf8');

    // Parse YAML
    const config = yaml.load(fileContents);

    // Validate config structure
    validateConfig(config);

    return config;
  } catch (error) {
    throw new Error(`Failed to load configuration: ${error.message}`);
  }
}

/**
 * Validate configuration structure
 * @param {Object} config - Configuration object to validate
 */
function validateConfig(config) {
  if (!config) {
    throw new Error('Configuration is empty');
  }

  if (!config.data_sources || !Array.isArray(config.data_sources)) {
    throw new Error('Configuration must include data_sources array');
  }

  if (!config.checks || !Array.isArray(config.checks)) {
    throw new Error('Configuration must include checks array');
  }

  if (!config.scoring || !config.scoring.thresholds) {
    throw new Error('Configuration must include scoring thresholds');
  }

  // Validate data sources
  config.data_sources.forEach((source, index) => {
    if (!source.name) {
      throw new Error(`Data source at index ${index} missing 'name' field`);
    }
    if (!source.type) {
      throw new Error(`Data source '${source.name}' missing 'type' field`);
    }
    if (!source.path) {
      throw new Error(`Data source '${source.name}' missing 'path' field`);
    }
    if (!['csv', 'json'].includes(source.type)) {
      throw new Error(`Data source '${source.name}' has invalid type '${source.type}'. Must be 'csv' or 'json'`);
    }
  });

  // Validate checks
  config.checks.forEach((check, index) => {
    if (!check.name) {
      throw new Error(`Check at index ${index} missing 'name' field`);
    }
    if (!check.source) {
      throw new Error(`Check '${check.name}' missing 'source' field`);
    }
    if (!check.type) {
      throw new Error(`Check '${check.name}' missing 'type' field`);
    }
    if (!['completeness', 'accuracy'].includes(check.type)) {
      throw new Error(`Check '${check.name}' has invalid type '${check.type}'`);
    }
    if (!check.field) {
      throw new Error(`Check '${check.name}' missing 'field' field`);
    }
  });
}

export default { loadConfig };
