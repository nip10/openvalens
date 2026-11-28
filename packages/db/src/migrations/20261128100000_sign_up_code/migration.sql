-- Apple Guideline 4: the app signs people up with a six-digit emailed code
-- instead of a link that opens the browser. Additive only: a keyed digest of
-- the code (null for a web request) and the wrong guesses made against it.
ALTER TABLE "sign_up_request"
  ADD COLUMN "code_hash" text,
  ADD COLUMN "code_attempts" integer DEFAULT 0 NOT NULL;
