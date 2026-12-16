export const AMAZON_AFFILIATE_TAG = "growandfix20-20";

/**
 * Return an Amazon URL that carries the GrowAndFix Associates tag.
 * Replaces an existing tag instead of duplicating it.
 */
export function withAmazonAffiliateTag(
  url: string,
  tag: string = AMAZON_AFFILIATE_TAG,
): string {
  if (/[?&]tag=/.test(url)) {
    return url.replace(/([?&]tag=)[^&#]*/, `$1${tag}`);
  }
  return `${url}${url.includes("?") ? "&" : "?"}tag=${tag}`;
}
