-- Existing manual and clinical markers keep a null link.
ALTER TABLE "body_comp_event" ADD COLUMN "weight_metric_sample_id" integer;
--> statement-breakpoint
ALTER TABLE "body_comp_event" ADD CONSTRAINT "body_comp_event_weight_sample_fk"
  FOREIGN KEY ("organization_id", "weight_metric_sample_id")
  REFERENCES "metric_sample" ("organization_id", "id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "body_comp_event" VALIDATE CONSTRAINT "body_comp_event_weight_sample_fk";
--> statement-breakpoint
CREATE UNIQUE INDEX "body_comp_event_weight_sample_key"
  ON "body_comp_event" ("organization_id", "weight_metric_sample_id")
  WHERE "weight_metric_sample_id" IS NOT NULL;
