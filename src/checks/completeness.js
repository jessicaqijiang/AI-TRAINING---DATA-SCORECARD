/**
 * Execute a completeness check on a dataset
 * @param {Array} data - Array of records to check
 * @param {Object} check - Check configuration
 * @returns {Object} Check result with score and details
 */
export function executeCompletenessCheck(data, check) {
  const { field, null_threshold = 0.05 } = check;

  if (!data || data.length === 0) {
    return {
      passed: false,
      score: 0,
      details: {
        total_records: 0,
        valid_records: 0,
        invalid_records: 0,
        threshold: (1 - null_threshold) * 100,
        error: 'No data to check'
      }
    };
  }

  const totalRecords = data.length;
  let validRecords = 0;
  let invalidRecords = 0;

  // Count non-null, non-empty values
  data.forEach(record => {
    const value = record[field];

    if (isValuePresent(value)) {
      validRecords++;
    } else {
      invalidRecords++;
    }
  });

  // Calculate score as percentage
  const score = (validRecords / totalRecords) * 100;

  // Expected threshold as percentage (e.g., 95% for null_threshold 0.05)
  const expectedThreshold = (1 - null_threshold) * 100;

  // Check passes if score meets or exceeds threshold
  const passed = score >= expectedThreshold;

  return {
    passed,
    score: Math.round(score * 10) / 10, // Round to 1 decimal place
    details: {
      total_records: totalRecords,
      valid_records: validRecords,
      invalid_records: invalidRecords,
      threshold: expectedThreshold,
      null_percentage: Math.round((invalidRecords / totalRecords) * 1000) / 10
    }
  };
}

/**
 * Check if a value is present (not null, undefined, or empty string)
 * @param {*} value - Value to check
 * @returns {boolean} True if value is present
 */
function isValuePresent(value) {
  return value !== null &&
         value !== undefined &&
         value !== '' &&
         String(value).trim() !== '';
}

export default { executeCompletenessCheck };
