const TEXT = { title: ['Title', 100], genre: ['Genre', 50] };

const toNumber = (v) =>
  typeof v === 'number' || (typeof v === 'string' && v.trim() !== '') ? Number(v) : NaN;

// partial = true for PATCH: only the fields that were sent are checked.
function validateMovie(body, partial = false) {
  const data = {};
  const errors = [];
  const input = body && typeof body === 'object' ? body : {};
  const sent = (key) => !partial || input[key] !== undefined;

  for (const [key, [label, max]] of Object.entries(TEXT)) {
    if (!sent(key)) continue;
    const value = typeof input[key] === 'string' ? input[key].trim() : '';
    if (!value) errors.push(`${label} is required`);
    else if (value.length > max) errors.push(`${label} is longer than ${max} characters`);
    else data[key] = value;
  }

  if (sent('releaseYear')) {
    const year = toNumber(input.releaseYear);
    if (Number.isInteger(year) && year >= 1888 && year <= 2100) data.releaseYear = year;
    else errors.push('Release year is required and must be between 1888 and 2100');
  }

  if (input.rating !== undefined) {
    if (input.rating === null || input.rating === '') data.rating = null;
    else {
      const rating = toNumber(input.rating);
      if (rating >= 0 && rating <= 10) data.rating = rating;
      else errors.push('Rating must be between 0 and 10');
    }
  }

  if (partial && !errors.length && !Object.keys(data).length) errors.push('Nothing to update');
  return { data, errors };
}

module.exports = validateMovie;
