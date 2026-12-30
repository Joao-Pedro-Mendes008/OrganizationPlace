import { createRemoteJWKSet, jwtVerify } from 'jose';

const keys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
);

export async function authenticate(header, env = process.env) {
  const match = /^(Bearer|Spring) ([\w.-]+)$/.exec(header ?? '');
  if (!match) return false;
  const [, provider, token] = match;
  if (provider === 'Spring') {
    const base = env.VITE_API_BASE_URL;
    if (!base) return false;
    const url = new URL('/api/auth/me', base);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return false;
    const res = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
    if (res.status >= 500 || res.status === 429) throw new Error('Session service unavailable');
    return res.ok && !!(await res.json()).userId;
  }
  const project = env.VITE_FIREBASE_PROJECT_ID || 'organization-place-2026';
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: 'https://securetoken.google.com/' + project,
      audience: project,
      algorithms: ['RS256'],
      requiredClaims: ['exp', 'iat', 'sub', 'auth_time'],
    });
    return !!payload.sub && ['password', 'google.com'].includes(payload.firebase?.sign_in_provider);
  } catch (error) {
    if (
      error instanceof TypeError ||
      ['ERR_JWKS_TIMEOUT', 'ERR_JOSE_GENERIC', 'ERR_JWKS_INVALID'].includes(error.code)
    )
      throw error;
    return false;
  }
}

export function protectedTracks(readCatalog, env, verify = authenticate) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    try {
      if (req.method !== 'GET') res.statusCode = 405;
      else if (!(await verify(req.headers.authorization, env))) res.statusCode = 401;
      else return res.end(await readCatalog());
    } catch (error) {
      console.error('tracks: service unavailable', error?.code || error?.name || 'unknown');
      res.statusCode = 503;
    }
    res.end('{}');
  };
}
