ALTER TABLE "service_pages" ADD COLUMN "kind" text DEFAULT 'service' NOT NULL;--> statement-breakpoint
ALTER TABLE "service_pages" ADD COLUMN "tagline" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "service_pages" ADD COLUMN "external_url" text;--> statement-breakpoint
-- v3 改版：v2 的服務頁內容與 v3 架構不同，清掉後由 seed 依 slug 補上 v3 內容（v2 未曾上線，無使用者資料）
DELETE FROM "service_pages" WHERE "slug" IN ('ads','social','designer-website','ai-systems','consulting','courses');--> statement-breakpoint
DELETE FROM "faqs" WHERE "page" = 'home';--> statement-breakpoint
DELETE FROM "settings" WHERE "key" IN ('brand','home','stats');
