import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261202190000 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table if not exists "topojs_seo" ("id" text not null, "title" text null, "description" text null, "canonical_url" text null, "noindex" boolean not null default false, "nofollow" boolean not null default false, "og_title" text null, "og_description" text null, "og_image" text null, "structured_data" jsonb null, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "topojs_seo_pkey" primary key ("id"));`,
    );
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_topojs_seo_deleted_at" ON "topojs_seo" ("deleted_at") WHERE deleted_at IS NULL;`,
    );
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "topojs_seo" cascade;`);
  }
}
