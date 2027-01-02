-- Historical trials lack invoice evidence. Leave both timestamps null.
ALTER TABLE "subscription"
  ADD COLUMN "initial_trial_ends_at" timestamptz,
  ADD COLUMN "first_paid_at" timestamptz;

