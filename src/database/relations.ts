import { relations } from 'drizzle-orm';
import {
  notes,
  notesTags,
  preferences,
  profiles,
  roles,
  tags,
  users,
  usersRoles
} from './entities.js';

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles),
  preferences: one(preferences),
  notes: many(notes),
  roles: many(usersRoles)
}));

export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id]
  })
}));

export const preferencesRelations = relations(preferences, ({ one }) => ({
  user: one(users, {
    fields: [preferences.userId],
    references: [users.id]
  })
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(usersRoles)
}));

export const usersRolesRelations = relations(usersRoles, ({ one }) => ({
  user: one(users, {
    fields: [usersRoles.userId],
    references: [users.id]
  }),
  role: one(roles, {
    fields: [usersRoles.roleId],
    references: [roles.id]
  })
}));

export const notesRelations = relations(notes, ({ one, many }) => ({
  author: one(users, {
    fields: [notes.userId],
    references: [users.id]
  }),
  tags: many(notesTags)
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  notes: many(notesTags)
}));

export const notesTagsRelations = relations(notesTags, ({ one }) => ({
  note: one(notes, {
    fields: [notesTags.noteId],
    references: [notes.id]
  }),
  tag: one(tags, {
    fields: [notesTags.tagId],
    references: [tags.id]
  })
}));
