export function compressLog(text) {
  return text
    // 1. Remove standard ISO timestamps (e.g., 2026-06-09T18:15:54Z) or bracketed times
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z?/g, '[TIME]')
    .replace(/\[\d{2}:\d{2}:\d{2}\]/g, '')
    // 2. Collapse repetitive identical lines (common in error loops)
    .split('\n')
    .filter((line, index, arr) => line !== arr[index - 1])
    // 3. Compress long absolute file paths down to just the relative file name
    .join('\n')
    .replace(/\/[\w\-\.]+\/[\w\-\.]+\/node_modules\//g, 'node_modules/')
    .trim();
}

export function compressJson(text) {
  const obj = JSON.parse(text);
  
  const truncateArrays = (item) => {
    if (Array.isArray(item)) {
      // Safely bypass truncation for small or empty arrays
      if (item.length <= 3) {
        return item.map(truncateArrays);
      }
      // Truncate massive arrays keeping only the first and last elements for schema context
      return [
        truncateArrays(item[0]), 
        `... [Truncated ${item.length - 2} items] ...`, 
        truncateArrays(item[item.length - 1])
      ];
    } else if (item !== null && typeof item === 'object') {
      const newObj = {};
      for (const [key, value] of Object.entries(item)) {
        newObj[key] = truncateArrays(value);
      }
      return newObj;
    }
    return item;
  };

  const truncated = truncateArrays(obj);
  return JSON.stringify(truncated, null, 0); 
}

export function compressCode(text) {
  return text
    // 1. Remove single-line and multi-line comments
    .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1')
    // 2. Collapse multiple newlines into a single newline
    .replace(/\n\s*\n/g, '\n')
    // 3. Trim trailing whitespace per line safely
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .trim();
}