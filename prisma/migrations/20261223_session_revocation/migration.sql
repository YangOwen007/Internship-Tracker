-- Incrementing this counter revokes previously issued sessions without storing JWTs.
ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;
