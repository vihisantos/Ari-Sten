/**
 * Internal data contract for an eventual encrypted backup container.
 * NEVER write these plaintext CSV strings to external storage, logs or UI.
 * This module does not create or restore backups; clinical export is blocked
 * until authenticated encryption, snapshots and atomic restore pass #19/#26.
 */
export const BACKUP_FORMAT_VERSION = 1;
export const BACKUP_TABLES = {
  patients: ['id', 'full_name', 'birth_date', 'created_at', 'updated_at'],
  assessments: ['id', 'patient_id', 'protocol_version', 'current_module_id', 'current_item_id', 'created_at', 'updated_at'],
  assessment_answers: ['assessment_id', 'module_id', 'item_id', 'status', 'value_json', 'updated_at'],
  professor_profile: ['id', 'display_name', 'specialty', 'updated_at'],
} as const;

export type BackupTable = keyof typeof BACKUP_TABLES;
export type BackupCell = string | null;
export type BackupRow = readonly BackupCell[];
export interface BackupManifest {
  kind: 'ari-sten-encrypted-backup';
  formatVersion: 1;
  schemaVersion: number;
  createdAt: string;
  tables: Record<BackupTable, number>;
  attachments: readonly { path: string; bytes: number }[];
}

const MAX_ROWS = 100_000;
const MAX_CELL_LENGTH = 1_000_000;
const MAX_CSV_LENGTH = 20_000_000;
const TABLE_NAMES = Object.keys(BACKUP_TABLES) as BackupTable[];

/**
 * Reversible spreadsheet formula guard: all non-null values get a leading
 * apostrophe. A literal apostrophe in the original value is retained after
 * stripping exactly one prefix during parsing. Null uses an empty cell.
 * Even numeric identifiers are intentionally treated as strings.
 */
function encodeCell(value: BackupCell): string {
  if (value === null) return '';
  if (value.length > MAX_CELL_LENGTH) throw new Error('Célula CSV excede limite.');
  const protectedValue = "'" + value;
  return '"' + protectedValue.replace(/"/g, '""') + '"';
}

export function serializeBackupCsv(table: BackupTable, rows: readonly BackupRow[]): string {
  if (!(table in BACKUP_TABLES)) throw new Error('Tabela de backup desconhecida.');
  if (rows.length > MAX_ROWS) throw new Error('Muitas linhas para o backup.');
  const columns = BACKUP_TABLES[table];
  const header = columns.map(name => '"' + name + '"').join(',');
  const output = [header, ...rows.map(row => {
    if (row.length !== columns.length) throw new Error('Número incorreto de colunas CSV.');
    return row.map(encodeCell).join(',');
  })].join('\r\n') + '\r\n';
  if (output.length > MAX_CSV_LENGTH) throw new Error('CSV excede limite.');
  return output;
}

/** Strict RFC4180-style parser for CSV created by serializeBackupCsv. */
function parseRows(source: string): string[][] {
  if (source.length > MAX_CSV_LENGTH || source.includes('\0')) throw new Error('CSV inválido ou grande demais.');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let closed = false;
  let index = 0;
  while (index < source.length) {
    const ch = source[index];
    if (quoted) {
      if (ch === '"') {
        if (source[index + 1] === '"') { field += '"'; index += 2; continue; }
        quoted = false;
        closed = true;
      } else field += ch;
      index++;
      continue;
    }
    if (ch === '"' && field === '' && !closed) {
      quoted = true;
    } else if (ch === ',' || ch === '\r') {
      row.push(field); field = ''; closed = false;
      if (ch === '\r') {
        if (source[index + 1] !== '\n') throw new Error('Quebra de linha CSV inválida.');
        rows.push(row); row = []; index++;
        if (rows.length > MAX_ROWS + 1) throw new Error('Muitas linhas no CSV.');
      }
    } else if (ch === '\n') throw new Error('Quebra de linha CSV inválida.');
    else if (closed || ch === '"') throw new Error('Aspas CSV inválidas.');
    else field += ch;
    if (field.length > MAX_CELL_LENGTH + 1) throw new Error('Célula CSV excede limite.');
    index++;
  }
  if (quoted || field !== '' || row.length !== 0 || !source.endsWith('\r\n')) {
    throw new Error('CSV truncado ou inválido.');
  }
  return rows;
}

export function parseBackupCsv(table: BackupTable, csv: string): BackupCell[][] {
  if (!(table in BACKUP_TABLES)) throw new Error('Tabela de backup desconhecida.');
  const rows = parseRows(csv);
  const expected = BACKUP_TABLES[table];
  const [header, ...data] = rows;
  if (!header || header.length !== expected.length || header.some((value, i) => value !== expected[i])) {
    throw new Error('Cabeçalho ou versão CSV incompatível.');
  }
  return data.map(row => {
    if (row.length !== expected.length) throw new Error('Número incorreto de colunas CSV.');
    return row.map(cell => {
      if (cell === '') return null;
      if (!cell.startsWith("'")) throw new Error('Célula CSV desprotegida ou inválida.');
      const value = cell.slice(1);
      if (value.length > MAX_CELL_LENGTH) throw new Error('Célula CSV excede limite.');
      return value;
    });
  });
}

export function validateBackupManifest(input: unknown): BackupManifest {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Manifesto inválido.');
  const data = input as Record<string, unknown>;
  if (data.kind !== 'ari-sten-encrypted-backup' || data.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new Error('Formato de backup incompatível.');
  }
  if (!Number.isSafeInteger(data.schemaVersion) || (data.schemaVersion as number) < 1 || (data.schemaVersion as number) > 3) {
    throw new Error('Versão de banco incompatível.');
  }
  if (typeof data.createdAt !== 'string' || !/^\d{4}-\d\d-\d\dT/.test(data.createdAt) ||
      !Number.isFinite(Date.parse(data.createdAt))) throw new Error('Data de backup inválida.');
  const counts = data.tables;
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) throw new Error('Inventário de tabelas inválido.');
  const tableCounts = counts as Record<string, unknown>;
  if (Object.keys(tableCounts).length !== TABLE_NAMES.length ||
      TABLE_NAMES.some(name => !Number.isSafeInteger(tableCounts[name]) || (tableCounts[name] as number) < 0 || (tableCounts[name] as number) > MAX_ROWS)) {
    throw new Error('Contagem de tabelas incompatível.');
  }
  if (!Array.isArray(data.attachments) || data.attachments.length > 10_000) throw new Error('Anexos inválidos.');
  const paths = new Set<string>();
  for (const item of data.attachments as unknown[]) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Anexo inválido.');
    const attachment = item as Record<string, unknown>;
    if (typeof attachment.path !== 'string' || !/^attachments\/[a-zA-Z0-9/_-]+(\.[a-zA-Z0-9_-]+)?$/.test(attachment.path) ||
        attachment.path.includes('..') || paths.has(attachment.path) ||
        !Number.isSafeInteger(attachment.bytes) || (attachment.bytes as number) < 0) {
      throw new Error('Caminho, tamanho ou duplicidade de anexo inválido.');
    }
    paths.add(attachment.path);
  }
  return input as BackupManifest;
}
