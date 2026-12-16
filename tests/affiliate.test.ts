import { describe, expect, it } from "vitest";
import { AMAZON_AFFILIATE_TAG, withAmazonAffiliateTag } from "../src/utils/affiliate";

describe("withAmazonAffiliateTag", () => {
  it("uses the GrowAndFix Associates tag", () => {
    expect(AMAZON_AFFILIATE_TAG).toBe("growandfix20-20");
  });

  it("appends the tag to a bare URL", () => {
    expect(withAmazonAffiliateTag("https://www.amazon.com/dp/B0ABC")).toBe(
      "https://www.amazon.com/dp/B0ABC?tag=growandfix20-20",
    );
  });

  it("appends with & when the URL already has a query", () => {
    expect(withAmazonAffiliateTag("https://www.amazon.com/s?k=robot+mower")).toBe(
      "https://www.amazon.com/s?k=robot+mower&tag=growandfix20-20",
    );
  });

  it("replaces an existing tag instead of duplicating it", () => {
    expect(withAmazonAffiliateTag("https://www.amazon.com/dp/B0ABC?tag=wrong-20&th=1")).toBe(
      "https://www.amazon.com/dp/B0ABC?tag=growandfix20-20&th=1",
    );
    expect(withAmazonAffiliateTag("https://www.amazon.com/dp/B0ABC?th=1&tag=wrong-20")).toBe(
      "https://www.amazon.com/dp/B0ABC?th=1&tag=growandfix20-20",
    );
  });

  it("leaves an already-correct tag alone", () => {
    const url = "https://www.amazon.com/dp/B0ABC?tag=growandfix20-20";
    expect(withAmazonAffiliateTag(url)).toBe(url);
  });
});
