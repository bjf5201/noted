const seededPassword = 'Password123$';

export const tableNames = [
  'notes_tags',
  'notes',
  'profiles',
  'preferences',
  'roles',
  'sessions',
  'tags',
  'users_roles',
  'users'
];

export const fakeUsers = {
  basic: {
    username: 'basic',
    email: 'basic@example.com',
    password: seededPassword
  },
  moderator: {
    username: 'moderator',
    email: 'moderator@example.com',
    password: seededPassword
  },
  admin: {
    username: 'admin',
    email: 'admin@example.com',
    password: seededPassword
  }
} as const;
