import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { query } from './db.js';

const scryptAsync = promisify(scrypt);
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const SESSION_DAYS = 30;
const COOKIE = 'bookooda_session';

export const hashPassword = async (password) => {
    const salt = randomBytes(16);
    const key = await scryptAsync(password, salt, 64);
    return `${salt.toString('hex')}:${key.toString('hex')}`;
};

export const checkPassword = async (password, stored) => {
    // An unknown email takes as long as a wrong password, so nobody can find out who has an account
    const [salt, key] = (stored || `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
    const given = await scryptAsync(password, Buffer.from(salt, 'hex'), 64);
    return timingSafeEqual(given, Buffer.from(key, 'hex')) && Boolean(stored);
};

// The admin's email and password live only in the hosting settings, never in the code or database
export const adminEmail = () => (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
export const isAdminPassword = (password) => {
    const wanted = process.env.ADMIN_PASSWORD || '';
    return wanted.length >= 10 && timingSafeEqual(Buffer.from(sha256(password)), Buffer.from(sha256(wanted)));
};

const cookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
const readToken = (req) => (req.headers.cookie || '').split(/;\s*/)
    .find((part) => part.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || '';

export const startSession = async (res, userId) => {
    const token = randomBytes(32).toString('hex');
    await query('DELETE FROM sessions WHERE expires_at < now()');
    await query(`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`, [sha256(token), userId]);
    res.setHeader('Set-Cookie', cookie(token, SESSION_DAYS * 86400));
};

export const endSession = async (req, res) => {
    const token = readToken(req);
    if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)]);
    res.setHeader('Set-Cookie', cookie('', 0));
};

export const currentUser = async (req) => {
    const token = readToken(req);
    if (!token) return null;
    const [user] = await query(
        `SELECT u.id, u.email, u.full_name, u.phone, u.city, u.role
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = $1 AND s.expires_at > now()`, [sha256(token)]);
    if (user?.role === 'admin' && user.email !== adminEmail()) return null;
    return user || null;
};

// True when `key` was used more than `limit` times in the last `minutes`
export const tooMany = async (key, limit, minutes) => {
    await query("DELETE FROM attempts WHERE at < now() - interval '1 day'");
    const [{ count }] = await query(
        'SELECT count(*)::int AS count FROM attempts WHERE key = $1 AND at > now() - make_interval(mins => $2)', [key, minutes]);
    return count >= limit;
};
export const noteAttempt = (key) => query('INSERT INTO attempts (key) VALUES ($1)', [key]);
