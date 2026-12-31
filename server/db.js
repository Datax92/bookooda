import pg from 'pg';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    full_name text NOT NULL,
    phone text NOT NULL DEFAULT '',
    city text NOT NULL DEFAULT '',
    role text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
    token_hash text PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS applications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending',
    details jsonb NOT NULL DEFAULT '{}',
    listing jsonb NOT NULL DEFAULT '{}',
    exact_lat double precision,
    exact_lng double precision,
    public_lat double precision,
    public_lng double precision,
    admin_notes text NOT NULL DEFAULT '',
    submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz
);
CREATE TABLE IF NOT EXISTS documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind text NOT NULL,
    type text NOT NULL,
    data bytea NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS documents_user ON documents(user_id);
CREATE TABLE IF NOT EXISTS attempts (
    key text NOT NULL,
    at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attempts_key ON attempts(key, at);
`;

let pool;
let ready;

export const hasDatabase = () => Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);

const getPool = () => {
    if (!pool) {
        pool = new pg.Pool({
            connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL,
            max: 3,
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 8000,
        });
        pool.on('error', (err) => console.error('Database connection lost:', err.message));
    }
    return pool;
};

export const transaction = async (work) => {
    const client = await getPool().connect();
    try {
        await client.query('BEGIN');
        const result = await work(client);
        await client.query('COMMIT');
        return result;
    } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
    } finally {
        client.release();
    }
};

// Creates missing tables once per server start. The lock stops two starts from colliding.
const prepare = () => {
    ready ??= transaction(async (db) => {
        await db.query('SELECT pg_advisory_xact_lock(724001)');
        await db.query(SCHEMA);
    }).catch((err) => {
        ready = undefined;
        throw err;
    });
    return ready;
};

export const query = async (text, values) => {
    await prepare();
    return (await getPool().query(text, values)).rows;
};
