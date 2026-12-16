# GrowAndFix on Pinterest

This folder holds the profile artwork, 13 ready-to-upload pins and the copy for
the GrowAndFix Pinterest account. The images are 1000 x 1500 JPG files, sized
for Pinterest's 2:3 pin format. They use the site's accent green (`#2f7d32`), a
cream text panel and real cover images from the published posts.

## Account status

The account has not been created yet. Signup asks for an email verification
code and may show a CAPTCHA, and this workspace has no access to the
`contact@growandfix.com` inbox.

To finish the account:

1. Go to `https://www.pinterest.com/business/create/` and choose **Create a
   business account** (it is free and unlocks analytics).
2. Sign up with `contact@growandfix.com` and a strong password. Store the
   password in a password manager, never in the repo.
3. Verify the email using the code Pinterest sends.
4. Use a name and handle close to `GrowAndFix` and `growandfix`. If the handle
   is taken, try `growandfixcom` or `growandfixgarden`.
5. Upload `pinterest/avatar.png` as the profile photo.
6. Paste the bio below into the profile description.
7. Create the three boards below and paste their descriptions.
8. Claim the website `growandfix.com` in Settings > Claimed accounts. Pinterest
   offers an HTML meta tag or a DNS TXT record. If you choose the meta tag,
   send the tag here and it can be added to the site head.
9. Once the profile URL exists, add it to `src/config/social.json` in the
   `"pinterest"` field.

## Profile

**Name:** GrowAndFix

**Handle:** `growandfix` (fallbacks: `growandfixcom`, `growandfixgarden`)

**Bio:**

> Practical smart home, garden and DIY guides tested in a real house and garden. Honest reviews, how-tos and buying picks from GrowAndFix.

**Profile image:** `avatar.png` (400 x 400 PNG, safe inside Pinterest's circular crop)

## Boards

| Board | Description | Pins in this batch |
| --- | --- | --- |
| Smart Home Guides | Matter, Thread, Zigbee and Home Assistant guides, plus smart plugs and cameras that work locally. | 6 |
| Garden & Yard Ideas | Robot mowers, leaf blowers and seasonal lawn care checklists for real yards. | 4 |
| Home & DIY Ideas | Air purifiers, robot vacuums for pet hair and tools for everyday home repairs. | 3 |

## Files

- `avatar.png`: profile photo.
- `pins/*.jpg`: 13 pin images, 1000 x 1500 JPG.
- `pins.csv`: one row per pin with `image`, `board`, `title`, `description`, `link` and `alt_text`. Upload in this order to keep the copy in one place.

## First upload schedule

Upload the first 4 pins on the day the account goes live, then 2 pins a day
until the batch is done. Spread them across boards so the profile does not look
like one topic.

| Day | Pins to upload |
| --- | --- |
| Day 1 | smart-radiator-thermostats-explained.jpg, best-cordless-leaf-blowers.jpg, best-robot-vacuums-for-pet-hair.jpg, zigbee-vs-wifi-vs-matter.jpg |
| Day 2 | what-is-a-thread-border-router.jpg, leaf-blower-vacuum-combos.jpg, best-air-purifiers-for-pet-hair.jpg, best-smart-plugs-for-home-assistant.jpg |
| Day 3 | how-to-winterize-a-robot-lawn-mower.jpg, tapo-p110-vs-shelly-plug-s-gen3.jpg, best-cordless-drills-for-homeowners.jpg |
| Day 4 | anthbot-m9-review.jpg, tapo-cameras-home-assistant-onvif.jpg |

After the launch batch, make one new pin for each new post on its publish day.
The site publishes one post every two days, capped at five to six posts a week.
Add two to three pins a week from older posts as fresh images or alternate
crops, not identical re-uploads.

## Uploading a pin

1. Open Pinterest > Create Pin.
2. Upload the JPG from `pins/`.
3. Copy the title, description, link and alt text from the matching row in
   `pins.csv`.
4. Pick the board listed in the row.
5. Publish immediately, or use Pinterest's scheduling option and choose a time
   between 08:00 and 22:00 local time.

Pins link to growandfix.com posts, not to Amazon, so no affiliate tag is used
on Pinterest. The posts themselves keep the reader-supported notice and direct
Amazon links.

## Adding a new post pin

Keep the same structure as the existing files:

- 1000 x 1500 px JPG, quality around 88.
- Top 1020 px: the post cover image, cropped to fill the width.
- 12 px accent green divider (`#2f7d32`).
- Bottom panel in cream (`#f4f7f2`): uppercase category label, bold title in
  dark text (maximum 4 lines), footer with `GrowAndFix.com` and `Save for later`.
- Add a row to `pins.csv` with a sentence-case title, a factual description
  and the canonical post URL.
