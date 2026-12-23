-- IF NOT EXISTS: upstream plans to add the same value itself (M17-01).
ALTER TYPE "public"."locale" ADD VALUE IF NOT EXISTS 'fr';--> statement-breakpoint
-- The text-search configuration of a language. It compares text rather than the
-- enum because Postgres refuses a new enum value in the transaction that adds it,
-- and it is marked immutable because generated columns require it.
CREATE OR REPLACE FUNCTION "public"."hd_locale_regconfig"("value" "public"."locale") RETURNS regconfig
	LANGUAGE plpgsql IMMUTABLE STRICT PARALLEL SAFE
	SET search_path = pg_catalog
	AS $$ BEGIN
		RETURN CASE "value"::text
			WHEN 'ar' THEN 'pg_catalog.arabic'::regconfig
			WHEN 'fr' THEN 'pg_catalog.french'::regconfig
			ELSE 'pg_catalog.english'::regconfig
		END;
	END $$;--> statement-breakpoint
ALTER TABLE "hc_search_documents" ALTER COLUMN "search" SET EXPRESSION AS (setweight(to_tsvector("public"."hd_locale_regconfig"("locale"), "title"), 'A')
      || setweight(to_tsvector("public"."hd_locale_regconfig"("locale"), "description"), 'B')
      || setweight(to_tsvector("public"."hd_locale_regconfig"("locale"), "body_text"), 'C'));--> statement-breakpoint
-- Here the language is stored as text, so no function is needed.
ALTER TABLE "knowledge_chunks" ALTER COLUMN "search" SET EXPRESSION AS (to_tsvector(case "locale" when 'ar' then 'arabic'::regconfig when 'fr' then 'french'::regconfig else 'english'::regconfig end, "content"));
