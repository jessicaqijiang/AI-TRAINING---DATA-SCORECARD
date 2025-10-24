/**
 * Execute an accuracy check on a dataset
 * @param {Array} data - Array of records to check
 * @param {Object} check - Check configuration
 * @returns {Object} Check result with score and details
 */
export function executeAccuracyCheck(data, check) {
  const { field, data_type, min_value, max_value } = check;

  if (!data || data.length === 0) {
    return {
      passed: false,
      score: 0,
      details: {
        total_records: 0,
        valid_records: 0,
        invalid_records: 0,
        threshold: 100,
        error: 'No data to check'
      }
    };
  }

  const totalRecords = data.length;
  let validRecords = 0;
  let invalidRecords = 0;
  const invalidReasons = [];

  // Validate each record
  data.forEach((record, index) => {
    const value = record[field];
    const validation = validateValue(value, data_type, min_value, max_value);

    if (validation.valid) {
      validRecords++;
    } else {
      invalidRecords++;
      if (invalidReasons.length < 5) { // Keep first 5 examples
        invalidReasons.push({
          row: index + 1,
          value,
          reason: validation.reason
        });
      }
    }
  });

  // Calculate score as percentage
  const score = (validRecords / totalRecords) * 100;

  // Accuracy checks typically require 100% valid data
  const threshold = 100;
  const passed = score === threshold;

  return {
    passed,
    score: Math.round(score * 10) / 10,
    details: {
      total_records: totalRecords,
      valid_records: validRecords,
      invalid_records: invalidRecords,
      threshold,
      invalid_percentage: Math.round((invalidRecords / totalRecords) * 1000) / 10,
      sample_invalid_reasons: invalidReasons
    }
  };
}

/**
 * Validate a value against data type and range constraints
 * @param {*} value - Value to validate
 * @param {string} dataType - Expected data type ('integer', 'number', 'string')
 * @param {number} minValue - Minimum allowed value (for numbers)
 * @param {number} maxValue - Maximum allowed value (for numbers)
 * @returns {Object} Validation result with valid flag and reason
 */
function validateValue(value, dataType, minValue, maxValue) {
  // Check for null/undefined
  if (value === null || value === undefined || value === '') {
    return { valid: false, reason: 'Null or empty value' };
  }

  switch (dataType) {
    case 'integer':
      return validateInteger(value, minValue, maxValue);

    case 'number':
      return validateNumber(value, minValue, maxValue);

    case 'string':
      return validateString(value);

    default:
      return { valid: true, reason: null };
  }
}

/**
 * Validate integer value
 */
function validateInteger(value, minValue, maxValue) {
  const num = Number(value);

  if (isNaN(num)) {
    return { valid: false, reason: 'Not a number' };
  }

  if (!Number.isInteger(num)) {
    return { valid: false, reason: 'Not an integer' };
  }

  if (minValue !== undefined && num < minValue) {
    return { valid: false, reason: `Below minimum (${minValue})` };
  }

  if (maxValue !== undefined && num > maxValue) {
    return { valid: false, reason: `Above maximum (${maxValue})` };
  }

  return { valid: true, reason: null };
}

/**
 * Validate number value
 */
function validateNumber(value, minValue, maxValue) {
  const num = Number(value);

  if (isNaN(num)) {
    return { valid: false, reason: 'Not a number' };
  }

  if (minValue !== undefined && num < minValue) {
    return { valid: false, reason: `Below minimum (${minValue})` };
  }

  if (maxValue !== undefined && num > maxValue) {
    return { valid: false, reason: `Above maximum (${maxValue})` };
  }

  return { valid: true, reason: null };
}

/**
 * Validate string value
 */
function validateString(value) {
  if (typeof value !== 'string') {
    return { valid: false, reason: 'Not a string' };
  }

  return { valid: true, reason: null };
}

export default { executeAccuracyCheck };
