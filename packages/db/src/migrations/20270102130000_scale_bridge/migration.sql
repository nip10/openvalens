CREATE TABLE "scale_bridge_grant" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "organization_id" text NOT NULL,
  "user_id" text NOT NULL,
  "token_hash" text NOT NULL,
  "time_zone" text NOT NULL,
  "include_composition" boolean NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "last_synced_at" timestamptz,
  CONSTRAINT "scale_bridge_member_fk" FOREIGN KEY ("organization_id", "user_id")
    REFERENCES "member" ("organization_id", "user_id") ON DELETE CASCADE
);
--> statement-breakpoint
CREATE UNIQUE INDEX "scale_bridge_member_key" ON "scale_bridge_grant" ("organization_id", "user_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "scale_bridge_token_key" ON "scale_bridge_grant" ("token_hash");
