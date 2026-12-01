export function createId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  const timestamp = Date.now().toString(36).slice(-4);
  return `${prefix}_${timestamp}${random}`;
}

export function createBatchCode(cropName: string): string {
  const code = cropName
    .replace(/[^a-zA-Z]/g, '')
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, 'X');
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TR-${year}-${code}-${suffix}`;
}
