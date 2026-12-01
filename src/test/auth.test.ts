import { describe, expect, it } from 'vitest';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '@/services/authService';
import { getDatabase } from '@/services/dataService';
import { DEMO_PASSWORD } from '@/data/demoSeed';

describe('Authentication Service (Client-Side MVP)', () => {
  it('logs in a demo user and persists session', async () => {
    const user = await loginUser('farmer@traceroot.demo', DEMO_PASSWORD);
    expect(user.role).toBe('farmer');
    expect(user.email).toBe('farmer@traceroot.demo');

    const current = await getCurrentUser();
    expect(current?.id).toBe(user.id);

    logoutUser();
    expect(await getCurrentUser()).toBeNull();
  });

  it('rejects invalid password', async () => {
    await expect(loginUser('admin@traceroot.demo', 'WrongPassword!')).rejects.toThrow(
      'Invalid email or password.',
    );
  });

  it('registers a new buyer and creates a linked buyer profile', async () => {
    const user = await registerUser({
      name: 'Tariq Aziz',
      email: 'tariq@agrobuy.test',
      password: 'SecurePassword123',
      role: 'buyer',
      organization: 'AgroBuy Co.',
    });

    expect(user.role).toBe('buyer');
    const db = await getDatabase();
    const buyerProfile = db.buyers.find((b) => b.userId === user.id);
    expect(buyerProfile?.companyName).toBe('AgroBuy Co.');
  });

  it('prevents duplicate email registration', async () => {
    await expect(
      registerUser({
        name: 'Duplicate',
        email: 'admin@traceroot.demo',
        password: 'SecurePassword123',
        role: 'admin',
      }),
    ).rejects.toThrow('An account with this email already exists.');
  });
});
