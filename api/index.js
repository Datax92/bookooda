import { adminEmail, checkPassword, currentUser, endSession, hashPassword, isAdminPassword, noteAttempt, startSession, tooMany } from '../server/auth.js';
import { hasDatabase, query, transaction } from '../server/db.js';
import { cleanListing, LISTED_ROLES, shiftPlace, toListed } from '../server/listing.js';

// The whole Bookooda server: one function, reached at /api/... (see the rewrites in vercel.json)

class Refused extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const PROVIDERS = ['travel_agency', 'individual_agent', 'individual_guide', 'hotel_provider', 'car_rental', 'umrah_provider', 'trip_provider'];
const NEEDS_PIN = ['travel_agency', 'individual_agent', 'individual_guide', 'hotel_provider', 'car_rental'];
const NEEDS_LISTING = ['travel_agency', 'individual_agent', 'individual_guide'];
const STATUSES = ['under_review', 'approved', 'rejected'];
const FILE_TYPES = {
    'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
    'image/png': (b) => b.subarray(1, 4).toString() === 'PNG',
    'image/webp': (b) => b.subarray(8, 12).toString() === 'WEBP',
    'application/pdf': (b) => b.subarray(0, 5).toString() === '%PDF-',
};
const MAX_FILES = 25;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const cleanDetails = (details) => {
    if (!isPlainObject(details)) return {};
    if (JSON.stringify(details).length > 50000) throw new Refused(413, 'Too much text was sent');
    return Object.fromEntries(Object.entries(details)
        .map(([key, value]) => [key.slice(0, 80), text(String(value ?? ''), 4000)])
        .filter(([, value]) => value));
};

const APPLICATION = `
    SELECT a.id, a.status, a.details, a.listing, a.exact_lat, a.exact_lng, a.admin_notes, a.submitted_at,
           u.email, u.full_name, u.phone, u.city, u.role,
           (SELECT coalesce(json_agg(json_build_object('id', d.id, 'name', d.kind) ORDER BY d.created_at), '[]')
            FROM documents d WHERE d.user_id = u.id) AS documents
    FROM applications a JOIN users u ON u.id = a.user_id`;

// The shape the admin and verification pages use. Holds private details: only for the admin and the owner.
const toRequest = (row) => ({
    id: row.id,
    email: row.email,
    name: row.full_name,
    role: row.role,
    phone: row.phone,
    city: row.city,
    submittedDate: row.submitted_at.toISOString().slice(0, 10),
    status: row.status,
    verificationData: row.details,
    listing: row.listing,
    location: row.exact_lat === null ? null : { lat: row.exact_lat, lng: row.exact_lng },
    documents: row.documents,
    adminNotes: row.admin_notes,
});

const describe = async (user) => {
    const [row] = PROVIDERS.includes(user.role) ? await query(`${APPLICATION} WHERE a.user_id = $1`, [user.id]) : [];
    return {
        id: user.id,
        email: user.email,
        name: user.full_name,
        phone: user.phone,
        city: user.city,
        role: user.role,
        verificationStatus: PROVIDERS.includes(user.role) ? row?.status || 'unverified' : 'approved',
        verification: row ? toRequest(row) : null,
    };
};

const signedIn = async (req) => {
    const user = await currentUser(req);
    if (!user) throw new Refused(401, 'Please log in first');
    return user;
};
const adminOnly = async (req) => {
    const user = await signedIn(req);
    if (user.role !== 'admin') throw new Refused(403, 'Only the admin can do this');
};

const visitor = (req) => req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown';

const register = async (req, res) => {
    const { body } = req;
    const email = text(body.email, 254).toLowerCase();
    const fullName = text(body.full_name, 100);
    const role = body.role === 'travel_tours' ? 'travel_agency' : body.role || 'customer';
    const password = typeof body.password === 'string' ? body.password : '';
    const provider = PROVIDERS.includes(role);

    if (!provider && role !== 'customer') throw new Refused(400, 'This kind of account cannot be created here');
    if (!fullName) throw new Refused(400, 'Full name is required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Refused(400, 'Please enter a valid email');
    if (password.length < 8 || password.length > 200) throw new Refused(400, 'Password must be at least 8 characters');

    let place = null;
    if (NEEDS_PIN.includes(role)) {
        const { lat, lng } = body.pin || {};
        if (typeof lat !== 'number' || typeof lng !== 'number' || Math.abs(lat) > 80 || Math.abs(lng) > 180) {
            throw new Refused(400, 'Please place your pin on the map');
        }
        place = { exact: { lat, lng }, shown: shiftPlace({ lat, lng }) };
    }
    const listing = cleanListing(body.listing);
    if (NEEDS_LISTING.includes(role) && (!listing.services.length || !listing.languages.length || !listing.startingPrice || !listing.years)) {
        throw new Refused(400, 'Please choose your services, languages, starting price and experience');
    }
    const details = cleanDetails(body.details);

    const key = `register:${visitor(req)}`;
    if (await tooMany(key, 20, 60)) throw new Refused(429, 'Too many accounts from this connection. Please try again in an hour.');
    await noteAttempt(key);

    if (email === adminEmail()) throw new Refused(409, 'An account with this email already exists. Please log in.');
    const passwordHash = await hashPassword(password);
    let user;
    try {
        user = await transaction(async (db) => {
            const { rows: [created] } = await db.query(
                `INSERT INTO users (email, password_hash, full_name, phone, city, role) VALUES ($1, $2, $3, $4, $5, $6)
                 RETURNING id, email, full_name, phone, city, role`,
                [email, passwordHash, fullName, text(body.phone, 40), text(body.city, 80), role]);
            if (place) {
                await db.query(
                    `INSERT INTO applications (user_id, details, listing, exact_lat, exact_lng, public_lat, public_lng)
                     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [created.id, details, listing, place.exact.lat, place.exact.lng, place.shown.lat, place.shown.lng]);
            }
            return created;
        });
    } catch (err) {
        if (err.code === '23505') throw new Refused(409, 'An account with this email already exists. Please log in.');
        throw err;
    }
    await startSession(res, user.id);
    return describe(user);
};

const login = async (req, res) => {
    const email = text(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password.slice(0, 200) : '';
    const keys = [[`login:${email}:${visitor(req)}`, 8], [`login:${email}`, 40], [`login:${visitor(req)}`, 60]];
    for (const [key, limit] of keys) {
        if (await tooMany(key, limit, 15)) throw new Refused(429, 'Too many tries. Please wait 15 minutes.');
    }

    let user;
    if (email && email === adminEmail()) {
        if (isAdminPassword(password)) {
            [user] = await query(
                `INSERT INTO users (email, password_hash, full_name, role) VALUES ($1, '', 'Admin', 'admin')
                 ON CONFLICT (email) DO UPDATE SET role = 'admin', password_hash = '' RETURNING *`, [email]);
        }
    } else {
        const [found] = await query("SELECT * FROM users WHERE email = $1 AND role <> 'admin'", [email]);
        if (await checkPassword(password, found?.password_hash)) user = found;
    }
    if (!user) {
        for (const [key] of keys) await noteAttempt(key);
        throw new Refused(401, 'Wrong email or password');
    }
    await startSession(res, user.id);
    return describe(user);
};

// For providers who signed up with the short form, and for those asked to correct something
const submitApplication = async (req) => {
    const user = await signedIn(req);
    if (!PROVIDERS.includes(user.role)) throw new Refused(400, 'This account needs no verification');
    const [saved] = await query(
        `INSERT INTO applications (user_id, details) VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET details = applications.details || $2, status = 'pending', submitted_at = now()
         WHERE applications.status IN ('pending', 'rejected') RETURNING id`, [user.id, cleanDetails(req.body.details)]);
    if (!saved) throw new Refused(409, 'Your application is already being reviewed');
    return describe(user);
};

const addDocument = async (req) => {
    const user = await signedIn(req);
    if (!PROVIDERS.includes(user.role)) throw new Refused(403, 'This account cannot send documents');
    const kind = text(req.body.kind, 80);
    const { type } = req.body;
    const data = Buffer.from(typeof req.body.data === 'string' ? req.body.data : '', 'base64');
    if (!kind || !Object.hasOwn(FILE_TYPES, type) || !FILE_TYPES[type](data)) throw new Refused(400, 'Please send a JPG, PNG, WEBP or PDF file');
    if (data.length > 3200000) throw new Refused(413, 'This file is larger than 3 MB');
    const [saved] = await query(
        `INSERT INTO documents (user_id, kind, type, data)
         SELECT $1, $2, $3, $4 WHERE (SELECT count(*) FROM documents WHERE user_id = $1) < ${MAX_FILES} RETURNING id`,
        [user.id, kind, type, data]);
    if (!saved) throw new Refused(409, `You can send up to ${MAX_FILES} files`);
    return { id: saved.id };
};

const showDocument = async (req, res, id) => {
    await adminOnly(req);
    const [file] = await query('SELECT type, data FROM documents WHERE id = $1', [id]);
    if (!file) throw new Refused(404, 'Document not found');
    res.setHeader('Content-Type', file.type);
    res.setHeader('Content-Disposition', 'inline');
    res.statusCode = 200;
    res.end(file.data);
};

const reviewApplication = async (req, id) => {
    await adminOnly(req);
    const { status } = req.body;
    const notes = text(req.body.notes, 2000);
    if (!STATUSES.includes(status)) throw new Refused(400, 'Unknown status');
    if (status === 'rejected' && !notes) throw new Refused(400, 'Please write the reason');
    const [row] = await query('UPDATE applications SET status = $2, admin_notes = $3, reviewed_at = now() WHERE id = $1 RETURNING id', [id, status, notes]);
    if (!row) throw new Refused(404, 'Request not found');
    return { success: true };
};

const listAgents = async (res) => {
    const rows = await query(
        `SELECT a.id, a.listing, a.public_lat, a.public_lng, u.full_name, u.city, u.role
         FROM applications a JOIN users u ON u.id = a.user_id
         WHERE a.status = 'approved' AND a.public_lat IS NOT NULL AND u.role = ANY($1)
         ORDER BY a.submitted_at DESC LIMIT 1000`, [LISTED_ROLES]);
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return rows.map(toListed);
};

const route = async (req, res, path) => {
    const [, name, id, extra] = path.split('/');
    const on = (method, wanted) => req.method === method && path === wanted;
    if (id && !extra && UUID.test(id)) {
        if (req.method === 'GET' && name === 'documents') return showDocument(req, res, id);
        if (req.method === 'PUT' && name === 'applications') return reviewApplication(req, id);
    }
    if (on('GET', '/agents')) return listAgents(res);
    if (on('POST', '/register')) return register(req, res);
    if (on('POST', '/login')) return login(req, res);
    if (on('POST', '/logout')) return endSession(req, res).then(() => ({ success: true }));
    if (on('GET', '/me')) {
        const user = await currentUser(req);
        return { user: user ? await describe(user) : null };
    }
    if (on('POST', '/application')) return submitApplication(req);
    if (on('POST', '/documents')) return addDocument(req);
    if (on('GET', '/applications')) {
        await adminOnly(req);
        return (await query(`${APPLICATION} ORDER BY a.submitted_at DESC LIMIT 1000`)).map(toRequest);
    }
    if (on('GET', '/users')) {
        await adminOnly(req);
        return (await query(
            `SELECT u.email, u.full_name AS name, u.role, u.created_at,
                    CASE WHEN u.role = 'customer' THEN 'approved' ELSE coalesce(a.status, 'unverified') END AS "verificationStatus"
             FROM users u LEFT JOIN applications a ON a.user_id = u.id
             WHERE u.role <> 'admin' ORDER BY u.created_at DESC LIMIT 1000`));
    }
    if (on('GET', '/notifications')) {
        await signedIn(req);
        return []; // nothing creates notifications yet
    }
    throw new Refused(404, 'Not found');
};

const send = (res, status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
};

const sameSite = (req) => {
    const { origin } = req.headers;
    if (!origin) return true;
    try {
        return new URL(origin).host === (req.headers['x-forwarded-host'] || req.headers.host);
    } catch {
        return false;
    }
};

export default async function handler(req, res) {
    const url = new URL(req.url, 'http://x');
    const path = `/${url.searchParams.get('path') ?? url.pathname.replace(/^\/api\/?/, '')}`.replace(/\/+$/, '') || '/';
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
        if (path === '/health') return send(res, 200, { database: hasDatabase(), admin: Boolean(adminEmail() && (process.env.ADMIN_PASSWORD || '').length >= 10) });
        if (!hasDatabase()) throw new Refused(503, 'Accounts are not open yet. Please try again soon.');
        if (req.method !== 'GET') {
            if (!sameSite(req)) throw new Refused(403, 'Request refused');
            let body;
            try {
                body = req.body; // Vercel reads the JSON here and throws when it is broken
            } catch { /* refused below */ }
            if (!(req.headers['content-type'] || '').startsWith('application/json') || !isPlainObject(body)) throw new Refused(400, 'Request not understood');
        }
        const result = await route(req, res, path);
        if (!res.writableEnded) send(res, 200, result);
    } catch (err) {
        if (!(err instanceof Refused)) console.error(req.method, path, err);
        res.setHeader('Cache-Control', 'no-store');
        send(res, err.status || 500, { detail: err instanceof Refused ? err.message : 'Something went wrong on our side. Please try again.' });
    }
}
