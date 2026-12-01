import {
  notes,
  notesTags,
  preferences,
  profiles,
  roles,
  tags,
  users,
  usersRoles
} from 'noted/database/entities.js';
import {
  notesRelations,
  notesTagsRelations,
  preferencesRelations,
  profilesRelations,
  rolesRelations,
  tagsRelations,
  usersRelations,
  usersRolesRelations
} from 'noted/database/relations.js';

export const drizzleSchema = {
  notes,
  notesTags,
  preferences,
  profiles,
  roles,
  tags,
  users,
  usersRoles,
  notesRelations,
  notesTagsRelations,
  preferencesRelations,
  profilesRelations,
  rolesRelations,
  tagsRelations,
  usersRelations,
  usersRolesRelations
};

export type DrizzleSchema = typeof drizzleSchema;
