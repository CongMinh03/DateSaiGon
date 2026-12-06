import { describe, it, expect } from 'vitest';
import { registerSchema } from '../../src/features/auth/schema';
import { hashPassword, verifyPassword } from '../../src/lib/password';
describe('password accounts', () => {
  it('normalizes usernames and rejects mismatches, weak passwords and privilege injection', () => {
    const input = {
      username: ' Test_User ',
      password: 'password123',
      confirmPassword: 'password123',
    };
    expect(registerSchema.parse(input).username).toBe('test_user');
    expect(
      registerSchema.safeParse({ ...input, confirmPassword: 'different' })
        .success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        ...input,
        password: 'short',
        confirmPassword: 'short',
      }).success,
    ).toBe(false);
    expect(registerSchema.safeParse({ ...input, role: 'ADMIN' }).success).toBe(
      false,
    );
  });
  it('salts hashes and rejects wrong passwords and missing accounts', async () => {
    const password = 'a secure password';
    const first = await hashPassword(password);
    const second = await hashPassword(password);
    expect(first).not.toBe(second);
    expect(first).not.toContain(password);
    expect(await verifyPassword(password, first)).toBe(true);
    expect(await verifyPassword('wrong', first)).toBe(false);
    expect(await verifyPassword(password, null)).toBe(false);
  });
});
