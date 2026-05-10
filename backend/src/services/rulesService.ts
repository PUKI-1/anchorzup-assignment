import * as sql from 'mssql';
import { getPool } from '../db';

export interface Rule {
  id: number;
  keyword: string;
  matchType: 'contains' | 'startsWith' | 'exact';
  actionType: 'highlight' | 'tooltip';
  color?: string;
  tooltipText?: string;
  isEnabled: boolean;
  createdAt: string;
}

function mapRow(row: Record<string, unknown>): Rule {
  return {
    id: row['Id'] as number,
    keyword: row['Keyword'] as string,
    matchType: row['MatchType'] as Rule['matchType'],
    actionType: row['ActionType'] as Rule['actionType'],
    color: (row['Color'] as string | null) ?? undefined,
    tooltipText: (row['TooltipText'] as string | null) ?? undefined,
    isEnabled: !!(row['IsEnabled'] as number),
    createdAt: String(row['CreatedAt']),
  };
}

export async function getAllRules(): Promise<Rule[]> {
  const pool = await getPool();
  const result = await pool.request().query(
    'SELECT Id, Keyword, MatchType, ActionType, Color, TooltipText, IsEnabled, CreatedAt FROM Rules ORDER BY CreatedAt DESC'
  );
  return result.recordset.map(mapRow);
}

export async function getEnabledRules(): Promise<Rule[]> {
  const pool = await getPool();
  const result = await pool.request().query(
    'SELECT Id, Keyword, MatchType, ActionType, Color, TooltipText, IsEnabled, CreatedAt FROM Rules WHERE IsEnabled = 1 ORDER BY CreatedAt DESC'
  );
  return result.recordset.map(mapRow);
}

export async function createRule(data: Omit<Rule, 'id' | 'createdAt'>): Promise<Rule> {
  const pool = await getPool();
  const result = await pool.request()
    .input('Keyword', sql.NVarChar(255), data.keyword)
    .input('MatchType', sql.NVarChar(20), data.matchType)
    .input('ActionType', sql.NVarChar(20), data.actionType)
    .input('Color', sql.NVarChar(50), data.color ?? null)
    .input('TooltipText', sql.NVarChar(255), data.tooltipText ?? null)
    .input('IsEnabled', sql.Bit, data.isEnabled ? 1 : 0)
    .query(`
      INSERT INTO Rules (Keyword, MatchType, ActionType, Color, TooltipText, IsEnabled)
      OUTPUT INSERTED.Id, INSERTED.Keyword, INSERTED.MatchType, INSERTED.ActionType,
             INSERTED.Color, INSERTED.TooltipText, INSERTED.IsEnabled, INSERTED.CreatedAt
      VALUES (@Keyword, @MatchType, @ActionType, @Color, @TooltipText, @IsEnabled)
    `);
  return mapRow(result.recordset[0]);
}

export async function toggleRule(id: number): Promise<Rule | null> {
  const pool = await getPool();
  const result = await pool.request()
    .input('Id', sql.Int, id)
    .query(`
      UPDATE Rules SET IsEnabled = ~IsEnabled
      OUTPUT INSERTED.Id, INSERTED.Keyword, INSERTED.MatchType, INSERTED.ActionType,
             INSERTED.Color, INSERTED.TooltipText, INSERTED.IsEnabled, INSERTED.CreatedAt
      WHERE Id = @Id
    `);
  if (!result.recordset.length) return null;
  return mapRow(result.recordset[0]);
}

export async function deleteRule(id: number): Promise<boolean> {
  const pool = await getPool();
  const result = await pool.request()
    .input('Id', sql.Int, id)
    .query('DELETE FROM Rules WHERE Id = @Id');
  return (result.rowsAffected[0] ?? 0) > 0;
}
