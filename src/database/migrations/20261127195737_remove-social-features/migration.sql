CREATE TABLE "notes_tags" (
	"note_id" integer,
	"tag_id" integer,
	CONSTRAINT "notes_tags_pkey" PRIMARY KEY("note_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" varchar(64) PRIMARY KEY,
	"user_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_accessed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tags" (
	"id" serial PRIMARY KEY,
	"name" varchar NOT NULL UNIQUE
);
--> statement-breakpoint
ALTER TABLE "user_roles" RENAME TO "users_roles";--> statement-breakpoint
ALTER TABLE "notes" RENAME CONSTRAINT "notes_user_id_users_id_fk" TO "notes_user_id_users_id_fkey";--> statement-breakpoint
ALTER TABLE "users_roles" RENAME CONSTRAINT "user_roles_user_id_users_id_fk" TO "users_roles_user_id_users_id_fkey";--> statement-breakpoint
ALTER TABLE "users_roles" RENAME CONSTRAINT "user_roles_role_id_roles_id_fk" TO "users_roles_role_id_roles_id_fkey";--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile_image_uri" text DEFAULT 'https://localhost:3000/images/defaultProfile.jpg' NOT NULL;--> statement-breakpoint
ALTER TABLE "users_roles" RENAME CONSTRAINT "user_roles_pkey" TO "users_roles_pkey";--> statement-breakpoint
ALTER TABLE "profiles" DROP COLUMN "profile_image_uri";--> statement-breakpoint
ALTER TABLE "users_roles" DROP COLUMN "id";--> statement-breakpoint
ALTER TABLE "users_roles" ADD PRIMARY KEY ("user_id","role_id");--> statement-breakpoint
ALTER TABLE "notes" ALTER COLUMN "title" SET DATA TYPE varchar(100) USING "title"::varchar(100);--> statement-breakpoint
ALTER TABLE "notes" ALTER COLUMN "created_at" SET DATA TYPE timestamp(3) with time zone USING "created_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "notes" ALTER COLUMN "updated_at" SET DATA TYPE timestamp(3) with time zone USING "updated_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "preferences" ALTER COLUMN "created_at" SET DATA TYPE timestamp(3) with time zone USING "created_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "preferences" ALTER COLUMN "updated_at" SET DATA TYPE timestamp(3) with time zone USING "updated_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "created_at" SET DATA TYPE timestamp(3) with time zone USING "created_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "updated_at" SET DATA TYPE timestamp(3) with time zone USING "updated_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "created_at" SET DATA TYPE timestamp(3) with time zone USING "created_at"::timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "updated_at" SET DATA TYPE timestamp(3) with time zone USING "updated_at"::timestamp(3) with time zone;--> statement-breakpoint
CREATE INDEX "notes_user_id_created_at_idx" ON "notes" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "notes_visibility_created_at_idx" ON "notes" ("visibility","created_at");--> statement-breakpoint
CREATE INDEX "notes_tags_tag_id_idx" ON "notes_tags" ("tag_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "sessions" ("expires_at");--> statement-breakpoint
ALTER TABLE "notes_tags" ADD CONSTRAINT "notes_tags_note_id_notes_id_fkey" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notes_tags" ADD CONSTRAINT "notes_tags_tag_id_tags_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notes" DROP CONSTRAINT "notes_user_id_users_id_fkey", ADD CONSTRAINT "notes_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "users_roles" DROP CONSTRAINT "users_roles_user_id_users_id_fkey", ADD CONSTRAINT "users_roles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "users_roles" DROP CONSTRAINT "users_roles_role_id_roles_id_fkey", ADD CONSTRAINT "users_roles_role_id_roles_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_username_length_check" CHECK (char_length("username") >= 3);