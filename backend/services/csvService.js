/**
 * Minimal CSV parser.
 *
 * Handles the shapes students actually upload: comma or semicolon separation,
 * quoted fields, doubled quotes inside a field, Windows and Unix line endings,
 * and a leading byte-order mark from Excel.
 */
const detectDelimiter = (headerLine) => {
  const counts = {
    ',': (headerLine.match(/,/g) || []).length,
    ';': (headerLine.match(/;/g) || []).length,
    '\t': (headerLine.match(/\t/g) || []).length
  };
  return Object.entries(counts).sort((left, right) => right[1] - left[1])[0][0] || ',';
};

const parseCsvRows = (text, { delimiter } = {}) => {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  if (!clean.trim()) return [];
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const separator = delimiter || detectDelimiter(firstLine);

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let index = 0; index < clean.length; index += 1) {
    const character = clean[index];
    if (inQuotes) {
      if (character === '"') {
        if (clean[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += character;
      }
    } else if (character === '"') {
      inQuotes = true;
    } else if (character === separator) {
      row.push(field);
      field = '';
    } else if (character === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (character !== '\r') {
      field += character;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''));
};

/**
 * Parses CSV text into a header list and row objects.
 * Duplicate headers are made unique so no column silently overwrites another.
 */
const parseCsv = (text, options = {}) => {
  const rows = parseCsvRows(text, options);
  if (!rows.length) return { columns: [], rows: [] };

  const [headerRow, ...dataRows] = rows;
  const seen = new Map();
  const columns = headerRow.map((raw, index) => {
    const label = String(raw || '').trim() || `Column ${index + 1}`;
    const count = seen.get(label) || 0;
    seen.set(label, count + 1);
    const key = count === 0 ? label : `${label} (${count + 1})`;
    return { key, label };
  });

  const objects = dataRows.map((cells) => {
    const record = {};
    columns.forEach((column, index) => {
      record[column.key] = cells[index] == null ? '' : String(cells[index]).trim();
    });
    return record;
  });

  return { columns, rows: objects };
};

module.exports = { parseCsv, parseCsvRows, detectDelimiter };
