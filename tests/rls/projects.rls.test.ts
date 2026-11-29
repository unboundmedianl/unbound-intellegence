/**
 * RLS-test: ziet een andere gebruiker mijn project? (Dat mag niet.)
 *
 * Deze test draait de echte migratie op een lege, lokale PostgreSQL-database
 * en doet zich daarna voor als verschillende gebruikers. Supabase-onderdelen
 * die lokaal niet bestaan (het schema `auth`, de rollen `anon` en
 * `authenticated` en de functie auth.uid()) bootsen we hieronder minimaal na,
 * op dezelfde manier als Supabase ze gebruikt.
 *
 * Draaien: zet TEST_DATABASE_URL en voer `npm run test:rls` uit (zie README.md).
 * Zonder TEST_DATABASE_URL wordt de test overgeslagen.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DATABASE_URL = process.env.TEST_DATABASE_URL;

const USER_A = "00000000-0000-4000-8000-00000000000a";
const USER_B = "00000000-0000-4000-8000-00000000000b";

const SUPABASE_SHIM = `
  drop table if exists public.projects cascade;
  drop function if exists public.set_updated_at cascade;
  drop schema if exists auth cascade;

  do $$ begin
    if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
    if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  end $$;

  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
  $$;

  grant usage on schema auth, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;

const migration = readFileSync(
  path.resolve(__dirname, "../../supabase/migrations/20261129090000_create_projects.sql"),
  "utf8",
);

describe.skipIf(!DATABASE_URL)("RLS op projects", () => {
  let db: Client;

  /** Voer `fn` uit als een bepaalde gebruiker, binnen een transactie die we terugdraaien. */
  async function as<T>(userId: string | null, fn: () => Promise<T>): Promise<T> {
    await db.query("begin");
    try {
      if (userId) {
        await db.query("set local role authenticated");
        await db.query("select set_config('request.jwt.claims', $1, true)", [
          JSON.stringify({ sub: userId, role: "authenticated" }),
        ]);
      } else {
        await db.query("set local role anon");
      }
      return await fn();
    } finally {
      await db.query("rollback");
    }
  }

  beforeAll(async () => {
    db = new Client({ connectionString: DATABASE_URL });
    await db.connect();
    await db.query(SUPABASE_SHIM);
    await db.query(migration);
    await db.query("insert into auth.users (id, email) values ($1, 'a@test.nl'), ($2, 'b@test.nl')", [
      USER_A,
      USER_B,
    ]);
    // Project van gebruiker A, aangemaakt zoals de app het doet: zonder owner_id,
    // de database vult die zelf in met auth.uid().
    await db.query("begin");
    await db.query("set local role authenticated");
    await db.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: USER_A }),
    ]);
    await db.query(
      "insert into public.projects (name, primary_domain) values ('Unboundmedia', 'unboundmedia.nl')",
    );
    await db.query("commit");
  });

  afterAll(async () => {
    await db?.end();
  });

  it("gebruiker A ziet het eigen project, met zichzelf als eigenaar", async () => {
    const rows = await as(USER_A, async () =>
      (await db.query("select name, owner_id from public.projects")).rows,
    );
    expect(rows).toEqual([{ name: "Unboundmedia", owner_id: USER_A }]);
  });

  it("gebruiker B ziet het project van A niet", async () => {
    const count = await as(USER_B, async () =>
      (await db.query("select count(*)::int as n from public.projects")).rows[0].n,
    );
    expect(count).toBe(0);
  });

  it("gebruiker B kan het project van A niet wijzigen of verwijderen", async () => {
    const updated = await as(USER_B, async () =>
      (await db.query("update public.projects set name = 'Gekaapt'")).rowCount,
    );
    const deleted = await as(USER_B, async () =>
      (await db.query("delete from public.projects")).rowCount,
    );
    expect(updated).toBe(0);
    expect(deleted).toBe(0);
  });

  it("gebruiker B kan geen project aanmaken op naam van A", async () => {
    await expect(
      as(USER_B, () =>
        db.query(
          "insert into public.projects (name, primary_domain, owner_id) values ('Nep', 'nep.nl', $1)",
          [USER_A],
        ),
      ),
    ).rejects.toThrow(/row-level security/);
  });

  it("een bezoeker zonder login krijgt geen toegang", async () => {
    await expect(as(null, () => db.query("select * from public.projects"))).rejects.toThrow(
      /permission denied/,
    );
  });

  it("de database weigert een ongeldig domein, ook als de app dat zou missen", async () => {
    await expect(
      as(USER_A, () =>
        db.query("insert into public.projects (name, primary_domain) values ('X', 'https://x.nl')"),
      ),
    ).rejects.toThrow(/check constraint/);
  });
});
