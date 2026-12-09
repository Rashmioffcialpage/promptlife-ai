CREATE TABLE "student_assignments" (
	"user_id" text NOT NULL,
	"id" text NOT NULL,
	"payload" text NOT NULL,
	"updated_at" text NOT NULL,
	CONSTRAINT "student_assignments_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE INDEX "student_assignments_user_updated_idx" ON "student_assignments" USING btree ("user_id","updated_at");