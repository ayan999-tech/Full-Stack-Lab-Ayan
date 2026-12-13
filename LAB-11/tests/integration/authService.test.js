import { afterEach, describe, expect, it } from "vitest";
import { demoRepository } from "../../src/data/localRepository.js";
import { DEMO_CREDENTIALS_KEY, removeKey } from "../../src/data/storage.js";
import { authService } from "../../src/services/local/authService.js";

afterEach(() => {
  demoRepository.reset();
  removeKey(DEMO_CREDENTIALS_KEY);
});

describe("standalone demonstration identity service", () => {
  it("authenticates only seeded demo credentials and supports password rotation", async () => {
    await expect(
      authService.login("customer@example.test", "wrong-password"),
    ).rejects.toThrow(/not recognized/i);
    const account = await authService.login(
      "customer@example.test",
      "verdant-customer",
    );
    await authService.changePassword(
      account,
      "verdant-customer",
      "new-demo-password",
    );
    await expect(
      authService.login("customer@example.test", "verdant-customer"),
    ).rejects.toThrow(/not recognized/i);
    expect(
      (await authService.login("customer@example.test", "new-demo-password"))
        .id,
    ).toBe(account.id);
  });

  it("registers without storing plaintext passwords and keeps changed email credentials usable", async () => {
    const account = await authService.register({
      name: "Demo Learner",
      email: "learner@example.test",
      password: "local-demo-password",
    });
    const stored = localStorage.getItem(DEMO_CREDENTIALS_KEY);
    expect(stored).not.toContain("local-demo-password");
    await expect(
      authService.login(account.email, "local-demo-password"),
    ).resolves.toMatchObject({ id: account.id });
    await authService.updateProfile(account.id, {
      name: account.name,
      email: "updated@example.test",
    });
    await expect(
      authService.login("learner@example.test", "local-demo-password"),
    ).rejects.toThrow(/not recognized/i);
    await expect(
      authService.login("updated@example.test", "local-demo-password"),
    ).resolves.toMatchObject({ id: account.id });
  });

  it("prevents public administrator registration and duplicate accounts", async () => {
    await expect(
      authService.register({
        name: "Another Admin",
        email: "admin@example.test",
        password: "unsafe-demo-password",
      }),
    ).rejects.toThrow(/already exists/i);
    const account = await authService.register({
      name: "First Learner",
      email: "unique@example.test",
      password: "local-demo-password",
    });
    expect(account.role).toBe("customer");
  });

  it("migrates seeded demo credentials when the local profile email changes", async () => {
    const user = await authService.login(
      "customer@example.test",
      "verdant-customer",
    );
    await authService.updateProfile(user.id, {
      name: user.name,
      email: "changed@example.test",
    });
    await expect(
      authService.login("customer@example.test", "verdant-customer"),
    ).rejects.toThrow(/not recognized/i);
    await expect(
      authService.login("changed@example.test", "verdant-customer"),
    ).resolves.toMatchObject({ id: user.id });
  });
});
