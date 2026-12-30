import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
};

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

function getSqlEndpoint() {
  const conn = process.env.DATABASE_URL || process.env.DATABASE_URL_UNPOOLED || '';
  if (!conn) throw new Error('DATABASE_URL is not configured.');
  const parsed = new URL(conn);
  return {
    endpoint: `https://${parsed.hostname}/sql`,
    connString: conn,
  };
}

async function sqlQuery(query, params = []) {
  const { endpoint, connString } = getSqlEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': connString,
    },
    body: JSON.stringify({ query, params }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`SQL error ${res.status}: ${txt}`);
  }
  const data = await res.json();
  return Array.isArray(data.rows) ? data.rows : [];
}

async function sqlBatch(queries) {
  const { endpoint, connString } = getSqlEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': connString,
    },
    body: JSON.stringify({ queries }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`SQL batch error ${res.status}: ${txt}`);
  }
  const data = await res.json();
  return Array.isArray(data.results) ? data.results.map((r) => r.rows || []) : [];
}

function parseJsonCol(v) {
  if (!v) return {};
  if (typeof v === 'string') {
    try { return JSON.parse(v); } catch { return {}; }
  }
  return typeof v === 'object' ? v : {};
}

function normUser(u) {
  return String(u || '').trim().toLowerCase().replace(/\s+/g, '');
}

function displayUser(u) {
  return String(u || '').trim().replace(/\s+/g, '');
}

function hashPassword(password, saltHex) {
  const salt = saltHex || randomBytes(16).toString('hex');
  const hash = scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, saltHex, expectedHex) {
  if (!saltHex || !expectedHex) return false;
  try {
    const derived = scryptSync(String(password), saltHex, 64, { N: 16384, r: 8, p: 1 });
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function hashToken(rawToken) {
  return createHash('sha256').update(String(rawToken)).digest('hex');
}

async function readJsonBody(request) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BODY_BYTES) return { error: json(413, { error: 'Payload too large (max 2 MB).' }) };
  const text = await request.text();
  if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
    return { error: json(413, { error: 'Payload too large (max 2 MB).' }) };
  }
  if (!text) return { data: {} };
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { error: json(400, { error: 'Expected JSON object body.' }) };
    }
    return { data: parsed };
  } catch {
    return { error: json(400, { error: 'Invalid JSON request body.' }) };
  }
}

async function issueSession(accountId) {
  const now = Date.now();
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  await sqlBatch([
    { query: 'DELETE FROM planner_sessions WHERE account_id = $1 AND expires_at < $2', params: [accountId, now] },
    { query: 'INSERT INTO planner_sessions (token_hash, account_id, created_at, expires_at) VALUES ($1, $2, $3, $4)', params: [tokenHash, accountId, now, now + SESSION_TTL_MS] },
  ]);
  return rawToken;
}

async function authenticate(request) {
  const auth = request.headers.get('authorization') || '';
  const m = /^Bearer\s+([a-fA-F0-9]{32,128})$/.exec(auth.trim());
  if (!m) return null;
  const tokenHash = hashToken(m[1]);
  const now = Date.now();
  const rows = await sqlQuery(
    `SELECT s.token_hash, s.account_id, s.expires_at,
            a.display_username, a.name, a.created_at
       FROM planner_sessions s
       JOIN planner_accounts a ON a.id = s.account_id
      WHERE s.token_hash = $1 AND s.expires_at > $2`,
    [tokenHash, now]
  );
  if (!rows.length) return null;
  const row = rows[0];
  if (Number(row.expires_at) - now < 120 * 24 * 60 * 60 * 1000) {
    sqlQuery('UPDATE planner_sessions SET expires_at = $1 WHERE token_hash = $2', [now + SESSION_TTL_MS, tokenHash]).catch(() => {});
  }
  return {
    tokenHash,
    account: {
      id: row.account_id,
      username: row.display_username,
      name: row.name,
      createdAt: Number(row.created_at),
    },
  };
}

function sanitizeState(input) {
  return input && typeof input === 'object' && !Array.isArray(input) ? input : {};
}

function makeAccountId(candidate) {
  if (typeof candidate === 'string' && /^u_[a-zA-Z0-9_-]{4,64}$/.test(candidate)) {
    return candidate;
  }
  return 'u_' + Date.now().toString(36) + randomBytes(6).toString('hex');
}

async function handleSignup(request, allowExisting) {
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  const body = parsed.data;

  const u = normUser(body.username);
  const disp = displayUser(body.username);
  const name = String(body.name || '').trim().slice(0, 80);
  const password = String(body.password || '');

  if (u.length < 2 || u.length > 48) {
    return json(400, { error: 'Username must be between 2 and 48 characters.' });
  }
  if (!name) return json(400, { error: 'Please enter your name.' });
  if (password.length < 4 || password.length > 256) {
    return json(400, { error: 'Password must be between 4 and 256 characters.' });
  }

  try {
    const existing = await sqlQuery(
      'SELECT id, display_username, name, pw_salt, pw_hash, created_at FROM planner_accounts WHERE username = $1',
      [u]
    );
    if (existing.length > 0) {
      const acc = existing[0];
      if (!allowExisting) {
        return json(409, {
          code: 'USERNAME_TAKEN',
          error: 'That username is already taken. Switch to Sign in to open your planner.',
        });
      }
      if (!verifyPassword(password, acc.pw_salt, acc.pw_hash)) {
        return json(401, {
          code: 'BAD_PASSWORD',
          error: 'That username already exists on the cloud with a different password. Sign in with the cloud password.',
        });
      }
      const stRows = await sqlQuery('SELECT state_json, updated_at FROM planner_states WHERE account_id = $1', [acc.id]);
      const clientTs = Number(body.updatedAt) || 0;
      const initialState = body.initialState ? sanitizeState(body.initialState) : null;
      let finalState = parseJsonCol(stRows[0]?.state_json);
      let finalTs = Number(stRows[0]?.updated_at || 0);

      if (initialState && Object.keys(initialState).length > 0 && clientTs > finalTs) {
        finalState = initialState;
        finalTs = clientTs || Date.now();
        await sqlQuery(
          `INSERT INTO planner_states (account_id, state_json, updated_at)
           VALUES ($1, $2::jsonb, $3)
           ON CONFLICT (account_id) DO UPDATE SET state_json = EXCLUDED.state_json, updated_at = EXCLUDED.updated_at
           WHERE planner_states.updated_at < EXCLUDED.updated_at`,
          [acc.id, JSON.stringify(finalState), finalTs]
        );
      }
      const token = await issueSession(acc.id);
      return json(200, {
        created: false,
        token,
        account: { id: acc.id, username: acc.display_username, name: acc.name, createdAt: Number(acc.created_at) },
        state: finalState,
        updatedAt: finalTs,
      });
    }

    const now = Date.now();
    let id = makeAccountId(body.clientAccountId);
    const idCheck = await sqlQuery('SELECT 1 FROM planner_accounts WHERE id = $1', [id]);
    if (idCheck.length > 0) {
      id = 'u_' + Date.now().toString(36) + randomBytes(6).toString('hex');
    }

    const { salt, hash } = hashPassword(password);
    const initialState = sanitizeState(body.initialState);
    const stateTs = Number(body.updatedAt) || now;

    const results = await sqlBatch([
      {
        query: `INSERT INTO planner_accounts (id, username, display_username, name, pw_salt, pw_hash, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (username) DO NOTHING RETURNING id`,
        params: [id, u, disp || u, name, salt, hash, now],
      },
      {
        query: `INSERT INTO planner_states (account_id, state_json, updated_at)
                SELECT $1, $2::jsonb, $3 WHERE EXISTS (SELECT 1 FROM planner_accounts WHERE id = $1)`,
        params: [id, JSON.stringify(initialState), stateTs],
      },
    ]);

    if (!results[0]?.length) {
      return json(409, {
        code: 'USERNAME_TAKEN',
        error: 'That username is already taken. Switch to Sign in to open your planner.',
      });
    }

    const token = await issueSession(id);
    return json(201, {
      created: true,
      token,
      account: { id, username: disp || u, name, createdAt: now },
      state: initialState,
      updatedAt: stateTs,
    });
  } catch (err) {
    console.error('signup error:', err);
    return json(500, { error: 'Cloud account service error. Please try again.' });
  }
}

async function handleSignin(request) {
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  const body = parsed.data;

  const u = normUser(body.username);
  const password = String(body.password || '');
  if (!u || !password) return json(400, { error: 'Enter your username and password.' });

  try {
    const rows = await sqlQuery(
      'SELECT id, display_username, name, pw_salt, pw_hash, created_at FROM planner_accounts WHERE username = $1',
      [u]
    );
    if (!rows.length) {
      return json(404, { code: 'NOT_FOUND', error: 'No account found with that username.' });
    }
    const acc = rows[0];
    if (!verifyPassword(password, acc.pw_salt, acc.pw_hash)) {
      return json(401, { code: 'BAD_PASSWORD', error: 'Wrong password.' });
    }
    const stRows = await sqlQuery('SELECT state_json, updated_at FROM planner_states WHERE account_id = $1', [acc.id]);
    const token = await issueSession(acc.id);
    const state = parseJsonCol(stRows[0]?.state_json);
    const updatedAt = Number(stRows[0]?.updated_at || acc.created_at || Date.now());
    return json(200, {
      token,
      account: { id: acc.id, username: acc.display_username, name: acc.name, createdAt: Number(acc.created_at) },
      state,
      updatedAt,
    });
  } catch (err) {
    console.error('signin error:', err);
    return json(500, { error: 'Unable to reach cloud account right now.' });
  }
}

async function handleGetSync(request) {
  const session = await authenticate(request);
  if (!session) return json(401, { error: 'Session expired. Please sign in again.' });
  const rows = await sqlQuery('SELECT state_json, updated_at FROM planner_states WHERE account_id = $1', [session.account.id]);
  return json(200, {
    account: session.account,
    state: parseJsonCol(rows[0]?.state_json),
    updatedAt: Number(rows[0]?.updated_at || session.account.createdAt || 0),
  });
}

async function handlePutSync(request) {
  const session = await authenticate(request);
  if (!session) return json(401, { error: 'Session expired. Please sign in again.' });
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  const body = parsed.data;

  const incomingState = sanitizeState(body.state);
  const incomingTs = Number(body.updatedAt) || Date.now();
  const force = !!body.force;
  const newName = typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 80) : null;

  try {
    const upsertRows = await sqlQuery(
      `INSERT INTO planner_states (account_id, state_json, updated_at)
       VALUES ($1, $2::jsonb, $3)
       ON CONFLICT (account_id) DO UPDATE
         SET state_json = CASE WHEN ($4::boolean OR planner_states.updated_at <= $3::bigint) THEN EXCLUDED.state_json ELSE planner_states.state_json END,
             updated_at = CASE WHEN ($4::boolean OR planner_states.updated_at <= $3::bigint) THEN EXCLUDED.updated_at ELSE planner_states.updated_at END
       RETURNING updated_at, (updated_at = $3::bigint) AS applied`,
      [session.account.id, JSON.stringify(incomingState), incomingTs, force]
    );
    const row = upsertRows[0];
    if (newName && newName !== session.account.name) {
      await sqlQuery('UPDATE planner_accounts SET name = $1 WHERE id = $2', [newName, session.account.id]);
    }
    if (row && !row.applied && !force) {
      const latest = await sqlQuery('SELECT state_json, updated_at FROM planner_states WHERE account_id = $1', [session.account.id]);
      return json(200, {
        synced: false,
        conflict: true,
        state: parseJsonCol(latest[0]?.state_json),
        updatedAt: Number(latest[0]?.updated_at || row.updated_at),
      });
    }
    return json(200, { synced: true, conflict: false, updatedAt: incomingTs });
  } catch (err) {
    console.error('put sync error:', err);
    return json(500, { error: 'Cloud sync failed.' });
  }
}

async function handleChangePassword(request) {
  const session = await authenticate(request);
  if (!session) return json(401, { error: 'Session expired. Please sign in again.' });
  const parsed = await readJsonBody(request);
  if (parsed.error) return parsed.error;
  const oldPassword = String(parsed.data.oldPassword || '');
  const newPassword = String(parsed.data.newPassword || '');
  if (newPassword.length < 4 || newPassword.length > 256) {
    return json(400, { error: 'New password must be at least 4 characters.' });
  }
  const rows = await sqlQuery('SELECT pw_salt, pw_hash FROM planner_accounts WHERE id = $1', [session.account.id]);
  if (!rows.length) return json(404, { error: 'Account not found.' });
  if (!verifyPassword(oldPassword, rows[0].pw_salt, rows[0].pw_hash)) {
    return json(401, { error: 'Current password is incorrect.' });
  }
  const { salt, hash } = hashPassword(newPassword);
  await sqlQuery('UPDATE planner_accounts SET pw_salt = $1, pw_hash = $2 WHERE id = $3', [salt, hash, session.account.id]);
  return json(200, { ok: true });
}

async function handleSignout(request) {
  const session = await authenticate(request);
  if (!session) return json(200, { ok: true });
  await sqlQuery('DELETE FROM planner_sessions WHERE token_hash = $1', [session.tokenHash]);
  return json(200, { ok: true });
}

async function handleDeleteAccount(request) {
  const session = await authenticate(request);
  if (!session) return json(401, { error: 'Session expired. Please sign in again.' });
  await sqlQuery('DELETE FROM planner_accounts WHERE id = $1', [session.account.id]);
  return json(200, { ok: true });
}

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    let path = '/';
    try {
      path = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    } catch {
      return json(400, { error: 'Bad request URL.' });
    }
    if (request.method === 'GET' && (path === '/' || path === '/health')) {
      try {
        await sqlQuery('SELECT 1 AS ok');
        return json(200, { ok: true, service: 'ambitious-planner-sync' });
      } catch (err) {
        return json(503, { ok: false, error: 'Database unavailable', detail: String(err?.message || err) });
      }
    }
    if (request.method === 'POST' && path === '/signup') return handleSignup(request, false);
    if (request.method === 'POST' && path === '/ensure') return handleSignup(request, true);
    if (request.method === 'POST' && path === '/signin') return handleSignin(request);
    if (request.method === 'GET' && path === '/sync') return handleGetSync(request);
    if (request.method === 'PUT' && path === '/sync') return handlePutSync(request);
    if (request.method === 'POST' && path === '/change-password') return handleChangePassword(request);
    if (request.method === 'POST' && path === '/signout') return handleSignout(request);
    if (request.method === 'DELETE' && path === '/account') return handleDeleteAccount(request);
    return json(404, { error: 'Route not found.' });
  },
};
