CREATE TABLE "account_sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"expires" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"full_name" text NOT NULL,
	"password_hash" text,
	"google_subject" text,
	"role" text NOT NULL,
	"roles" text NOT NULL,
	"profiles" text DEFAULT '{}' NOT NULL,
	"profile_complete" boolean DEFAULT false NOT NULL,
	"accepted_at" text NOT NULL,
	CONSTRAINT "accounts_email_unique" UNIQUE("email"),
	CONSTRAINT "accounts_google_subject_unique" UNIQUE("google_subject")
);
--> statement-breakpoint
CREATE TABLE "auth_attempts" (
	"key" text PRIMARY KEY NOT NULL,
	"window" bigint NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_workspaces" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "document_uploads" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"workspace_id" text,
	"name" text NOT NULL,
	"content_type" text NOT NULL,
	"size" text NOT NULL,
	"object_key" text NOT NULL,
	"extracted_text" text,
	"created_at" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prompt_history" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"situation" text NOT NULL,
	"title" text NOT NULL,
	"prompt" text NOT NULL,
	"workspace_id" text,
	"input_score" integer,
	"created_at" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "account_sessions" ADD CONSTRAINT "account_sessions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_sessions_expiry" ON "account_sessions" USING btree ("expires");--> statement-breakpoint
CREATE INDEX "course_workspaces_user_created_idx" ON "course_workspaces" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "document_uploads_user_created_idx" ON "document_uploads" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "prompt_history_user_created_idx" ON "prompt_history" USING btree ("user_id","created_at");