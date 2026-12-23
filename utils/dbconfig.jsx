import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as Schema from './Schema'

// Server-only: this module must only be imported from server actions /
// server components. DATABASE_URL has no NEXT_PUBLIC_ prefix, so it is
// never shipped to the browser.
const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, { Schema });
