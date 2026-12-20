import { DEMO_USERS } from "../../data/seed/demoSeed.js";
import { demoRepository, DemoDomainError } from "../../data/localRepository.js";
import {
  DEMO_CREDENTIALS_KEY,
  readJson,
  writeJson,
} from "../../data/storage.js";

const seedCredentials = new Map([
  [
    "customer@example.test",
    { id: "demo-customer", password: "verdant-customer" },
  ],
  ["admin@example.test", { id: "demo-admin", password: "verdant-admin" }],
]);

async function digest(value) {
  const bytes = new TextEncoder().encode(value);
  const hashed = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hashed)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function getVerifiers() {
  const stored = readJson(DEMO_CREDENTIALS_KEY);
  return stored && typeof stored === "object" && !Array.isArray(stored)
    ? stored
    : {};
}

async function makeVerifier(password) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = [...saltBytes]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return { salt, verifier: await digest(`${salt}:${password}`) };
}

export const authService = {
  async login(email, password) {
    const key = email.trim().toLowerCase();
    const record = getVerifiers()[key];
    if (
      record &&
      record.verifier === (await digest(`${record.salt}:${password}`))
    ) {
      const user = demoRepository
        .getUsers()
        .find((entry) => entry.email.toLowerCase() === key);
      if (user) return user;
    }
    const seeded = seedCredentials.get(key);
    if (!record && seeded && seeded.password === password) {
      const user = demoRepository.getUser(seeded.id);
      if (user?.email.toLowerCase() === key) return user;
    }
    throw new DemoDomainError(
      "INVALID_CREDENTIALS",
      "Those demonstration credentials were not recognized.",
    );
  },
  async register({ name, email, password }) {
    const key = email.trim().toLowerCase();
    if (DEMO_USERS.some((entry) => entry.email === key))
      throw new DemoDomainError(
        "DUPLICATE_EMAIL",
        "That demonstration account already exists.",
      );
    const user = {
      id: `demo-${crypto.randomUUID()}`,
      name: name.trim(),
      email: key,
      role: "customer",
      createdAt: new Date().toISOString(),
    };
    const verifiers = getVerifiers();
    verifiers[key] = await makeVerifier(password);
    if (!writeJson(DEMO_CREDENTIALS_KEY, verifiers))
      throw new DemoDomainError(
        "STORAGE_UNAVAILABLE",
        "Browser storage is unavailable; account setup could not be retained.",
      );
    try {
      return demoRepository.createUser(user);
    } catch (error) {
      delete verifiers[key];
      writeJson(DEMO_CREDENTIALS_KEY, verifiers);
      throw error;
    }
  },
  async updateProfile(id, changes) {
    const before = demoRepository.getUser(id);
    if (!before)
      throw new DemoDomainError(
        "USER_NOT_FOUND",
        "Demo account was not found.",
      );
    const oldKey = before.email.toLowerCase();
    const nextKey = changes.email?.trim().toLowerCase() || oldKey;
    const verifiers = getVerifiers();
    if (nextKey !== oldKey) {
      const existing = verifiers[oldKey];
      const seeded = seedCredentials.get(oldKey);
      if (existing) verifiers[nextKey] = existing;
      else if (seeded) verifiers[nextKey] = await makeVerifier(seeded.password);
      delete verifiers[oldKey];
    }
    const updated = demoRepository.updateUser(id, {
      ...changes,
      email: nextKey,
    });
    if (nextKey !== oldKey && !writeJson(DEMO_CREDENTIALS_KEY, verifiers)) {
      demoRepository.updateUser(id, { name: before.name, email: before.email });
      throw new DemoDomainError(
        "STORAGE_UNAVAILABLE",
        "Browser storage is unavailable; the profile email was not retained.",
      );
    }
    return updated;
  },
  async changePassword(user, currentPassword, nextPassword) {
    const key = user.email.toLowerCase();
    const seeded = seedCredentials.get(key);
    const record = getVerifiers()[key];
    const valid = record
      ? record.verifier === (await digest(`${record.salt}:${currentPassword}`))
      : seeded?.password === currentPassword;
    if (!valid)
      throw new DemoDomainError(
        "INVALID_CURRENT_PASSWORD",
        "The current demonstration password is incorrect.",
      );
    const verifiers = getVerifiers();
    verifiers[key] = await makeVerifier(nextPassword);
    if (!writeJson(DEMO_CREDENTIALS_KEY, verifiers))
      throw new DemoDomainError(
        "STORAGE_UNAVAILABLE",
        "Browser storage is unavailable; the password was not changed.",
      );
  },
};
