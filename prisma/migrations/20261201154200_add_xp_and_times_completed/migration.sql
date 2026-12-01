-- AlterTable
ALTER TABLE "user_progress" ADD COLUMN     "times_completed" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;


-- Backfill seguro para registros ya completados
UPDATE "user_progress"
SET "times_completed" = GREATEST("times_played", 1)
WHERE "completed" = true AND "times_completed" = 0;

-- Backfill inicial de XP basado en historias ya completadas
UPDATE "users" u
SET "xp" = COALESCE((
  SELECT SUM(
    CASE
      WHEN UPPER(s."level") = 'A1' THEN 50 + GREATEST(up."times_completed" - 1, 0) * 10
      WHEN UPPER(s."level") = 'A2' THEN 75 + GREATEST(up."times_completed" - 1, 0) * 15
      ELSE 100 + GREATEST(up."times_completed" - 1, 0) * 20
    END
  )
  FROM "user_progress" up
  INNER JOIN "stories" s ON s."id" = up."story_id"
  WHERE up."user_id" = u."id" AND up."completed" = true
), 0)
WHERE u."xp" = 0;
