export interface JwtRuntimeConfig {
  secret: string;
  accessTtlSeconds: number;
  issuer: string;
  audience: string;
}

export function jwtRuntimeConfig(): JwtRuntimeConfig {
  const testMode = process.env.NODE_ENV === 'test';
  const variable = testMode ? 'JWT_TEST_SECRET' : 'JWT_SECRET';
  const secret = process.env[variable];
  if (
    !secret ||
    secret.length < 43 ||
    /^(change|your|example|test-secret)/i.test(secret)
  )
    throw new Error(
      `${variable} must be locally configured with at least 256 bits of entropy`,
    );
  const ttlName = testMode
    ? 'JWT_TEST_ACCESS_TTL_SECONDS'
    : 'JWT_ACCESS_TTL_SECONDS';
  const rawTtl = process.env[ttlName] ?? '900';
  if (!/^\d+$/.test(rawTtl))
    throw new Error(`${ttlName} must be a positive integer`);
  const accessTtlSeconds = Number(rawTtl);
  if (
    !Number.isSafeInteger(accessTtlSeconds) ||
    accessTtlSeconds < 60 ||
    accessTtlSeconds > 3600
  )
    throw new Error(`${ttlName} must be between 60 and 3600`);
  const issuer = process.env.JWT_ISSUER ?? 'verdant-market';
  const audience = process.env.JWT_AUDIENCE ?? 'verdant-market-web';
  if (!issuer.trim() || !audience.trim())
    throw new Error('JWT issuer and audience must not be empty');
  return { secret, accessTtlSeconds, issuer, audience };
}
