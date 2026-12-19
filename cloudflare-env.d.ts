declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    SITE_MANAGER?: string;
    BUCKET?: R2Bucket;
  }
}
