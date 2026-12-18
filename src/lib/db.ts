import { neon } from "@neondatabase/serverless";

export type Row = Record<string, unknown>;

export type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>;

export function getSql(): Sql | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const run = neon(url);
  return (strings, ...values) => run(strings, ...values);
}

export function mailConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.RESEND_API_KEY);
}
