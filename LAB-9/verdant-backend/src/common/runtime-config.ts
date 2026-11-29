import { isIP } from 'node:net';

export interface RuntimeConfig {
  nodeEnv: 'development' | 'test' | 'production';
  host: string;
  port: number;
  corsOrigins: string[];
}

export function validateRuntimeConfig(): RuntimeConfig {
  const rawNodeEnv = process.env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(rawNodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
  }
  const rawPort = process.env.PORT ?? '3000';
  if (!/^\d+$/.test(rawPort))
    throw new Error('PORT must be an integer from 1 to 65535');
  const port = Number(rawPort);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer from 1 to 65535');
  }
  const host = process.env.HOST ?? '127.0.0.1';
  const validDomain =
    /^(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)(?:\.(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?))*\.?$/.test(
      host,
    );
  if (
    !host ||
    host.length > 255 ||
    /\s/.test(host) ||
    (isIP(host) === 0 && !validDomain)
  ) {
    throw new Error('HOST must be a valid non-empty hostname or IP address');
  }
  const adminEmail = process.env.DEV_ADMIN_EMAIL;
  const adminPassword = process.env.DEV_ADMIN_PASSWORD;
  if (Boolean(adminEmail) !== Boolean(adminPassword)) {
    throw new Error(
      'DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD must be configured together',
    );
  }
  if (rawNodeEnv === 'production' && (adminEmail || adminPassword)) {
    throw new Error(
      'Development administrator credentials are not allowed in production',
    );
  }
  if (adminPassword && adminPassword.length < 16) {
    throw new Error('DEV_ADMIN_PASSWORD must contain at least 16 characters');
  }
  if (adminEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error('DEV_ADMIN_EMAIL must be a valid email');
  }
  const observeKey = process.env.OBSERVE_APP_KEY;
  const observeSecret = process.env.OBSERVE_APP_SECRET;
  if (Boolean(observeKey) !== Boolean(observeSecret)) {
    throw new Error(
      'OBSERVE_APP_KEY and OBSERVE_APP_SECRET must be configured together',
    );
  }
  const corsOrigins = (
    process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://127.0.0.1:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  for (const origin of corsOrigins) {
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error('CORS_ORIGINS must contain valid HTTP or HTTPS origins');
    }
    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      parsed.origin !== origin ||
      parsed.username ||
      parsed.password
    ) {
      throw new Error('CORS_ORIGINS must contain valid HTTP or HTTPS origins');
    }
  }
  return {
    nodeEnv: rawNodeEnv as RuntimeConfig['nodeEnv'],
    host,
    port,
    corsOrigins,
  };
}
