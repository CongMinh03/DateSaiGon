/** RFC-4180-style parser for bounded admin imports. No formula evaluation or URL fetching. */
export function parseCsv(text: string): Record<string, unknown>[] {
  if (text.length > 131072) throw new Error('Tệp vượt quá 128 KB');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === ',' && !quoted) {
      row.push(field);
      field = '';
    } else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((v) => v.trim())) rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (quoted) throw new Error('CSV có dấu ngoặc kép chưa đóng');
  row.push(field);
  if (row.some((v) => v.trim())) rows.push(row);
  const header = rows.shift()?.map((v) => v.trim().replace(/^\uFEFF/, ''));
  if (!header?.length || new Set(header).size !== header.length)
    throw new Error('Tên cột thiếu hoặc trùng');
  if (rows.length > 100) throw new Error('Tối đa 100 dòng mỗi lần');
  return rows.map((values, index) => {
    if (values.length !== header.length)
      throw new Error(`Dòng ${index + 2} không khớp số cột`);
    return Object.fromEntries(
      header.map((key, i) => {
        const value = values[i].trim();
        if (['priceMin', 'priceMax'].includes(key))
          return [key, value === '' ? null : Number(value)];
        if (key === 'durationMinutes') return [key, Number(value)];
        if (key === 'activityIds')
          return [key, value.split('|').filter(Boolean)];
        if (key === 'openingHours') return [key, JSON.parse(value || '{}')];
        return [key, value];
      }),
    );
  });
}
