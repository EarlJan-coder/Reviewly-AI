CREATE TABLE "document_key_terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"term" varchar(255) NOT NULL,
	"definition" text NOT NULL,
	"importance" varchar(32) DEFAULT 'HIGH' NOT NULL,
	"related_topic" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "document_key_terms" ADD CONSTRAINT "document_key_terms_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "document_key_terms" ADD CONSTRAINT "document_key_terms_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "document_key_terms_document_id_idx" ON "document_key_terms" USING btree ("document_id");--> statement-breakpoint
CREATE INDEX "document_key_terms_user_id_idx" ON "document_key_terms" USING btree ("user_id");