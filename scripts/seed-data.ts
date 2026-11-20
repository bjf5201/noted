export const fakePassword = 'Password123$';

export const fakeUsers = {
  basic: {
    username: 'basic',
    email: 'basic@example.com',
    password: fakePassword
  },
  moderator: {
    username: 'moderator',
    email: 'moderator@example.com',
    password: fakePassword
  },
  admin: {
    username: 'admin',
    email: 'admin@example.com',
    password: fakePassword
  }
} as const;
