declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    SITE_MANAGER?: string;
    ACCESS_TEAM_DOMAIN?: string;
    ACCESS_AUD?: string;
    MANAGE_PASSWORD?: string;
    BUCKET?: R2Bucket;
  }
}
