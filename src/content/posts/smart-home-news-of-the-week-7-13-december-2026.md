---
title: "Smart home news of the week: update Home Assistant now, IKEA’s €14.99 radiator thermostat, and a robot with arms"
description: "Smart home news, 7-13 December 2026: Home Assistant 2026.12.2 security update, IKEA's €14.99 Matter radiator thermostat, Hue in Apple Home, and Matic's robot with arms."
date: 2026-12-14
image: "../../assets/images/imported/pexels-photo-28940512.jpg"
authors: ["misho"]
categories: ["News"]
slug: "news/smart-home-news-of-the-week-7-13-december-2026"
---

Week of 7-13 December 2026 · 6 stories

A security update you should install today, a radiator thermostat that costs less than a pizza, and a robot that picks up shoes. The week of 7-13 December also brought Hue cameras into Apple Home, WAGO’s in-wall Matter modules into Home Assistant’s certified list, and Shelly’s first ambient lights.

1

### [Update Home Assistant now: 2026.12.2 fixes a critical flaw](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/)

On 10 December, security researchers publicly disclosed critical vulnerabilities in orjson, the JSON library Home Assistant uses. The flaws could allow arbitrary code execution or altered parsing of untrusted data. Home Assistant shipped 2026.12.2 straight away, swapping the library for a fixed fork, and remote access through its Link service was disabled for 2026.12.1 and older until you update. There is no evidence any instance was exploited.

**What it means for you:** This is the one job for this week if you run Home Assistant. Update to 2026.12.2 or later, and update ESPHome and Music Assistant too if you use them. If the update does not show, look under Settings, then the three-dot menu, then Check for updates. Remote access staying off until you update is a deliberate push, and a fair one.

Source: [Home Assistant, 11 December 2026](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/)
Read more: [Best smart plugs for Home Assistant](/smart-home/best-smart-plugs-for-home-assistant-5-picks-that-actually-earn-their-outlet/)

2

### [IKEA’s first smart radiator thermostat costs €14.99 in Germany](https://matterdevices.io/news/ikea-launches-liljebagge-thermostat-with-matter-over-thread/)

IKEA’s LILJEBAGGE replaces the thermostatic head on a water-based radiator and gives room-by-room control over Matter over Thread, with a DIRIGERA hub or another Matter controller and Thread border router. It has a display, plus and minus buttons in 0.5°C steps, six valve adapters in the box, and runs on two AA batteries, not included, with about 18 months claimed. It keeps working manually if the network drops. The German price is €14.99, with €19.99 to €20 in several other European markets, rolling out through December and January.

**What it means for you:** At this price, smart radiator valves stop being a luxury and start being something you fit room by room. Two cautions before you buy a box of them. It only fits water radiators, and IKEA confirmed on 11 December a software issue where some radiators keep heating after being turned down, with a fix expected in the coming weeks. Buy one, test it on one valve, then decide.

Source: [MatterDevices, 11 December 2026](https://matterdevices.io/news/ikea-launches-liljebagge-thermostat-with-matter-over-thread/)
Read more: [Zigbee vs Wi-Fi vs Matter](/smart-home/zigbee-vs-wifi-vs-matter/)

3

### [Philips Hue wired cameras and doorbell now show up in Apple Home](https://9to5mac.com/2026/12/10/philips-hue-doorbell-and-cameras-just-got-more-useful-with-apple-home/)

A firmware update released on 8 December adds Apple Home support to Hue’s wired Secure cameras and wired video doorbell. You get live view and notifications in Apple’s Home app. Pairing and local control need an iPhone on iOS 18 or later, or an iPad on iPadOS 18 or later. Notifications, automations and remote access need a HomePod or Apple TV acting as home hub.

**What it means for you:** If your house already runs on Apple Home, Hue cameras now sit in the same app as everything else, which is where they should have been from the start. Know the limits before you buy: live view and notifications only, with no HomeKit Secure Video recording to iCloud, and the battery-powered Secure cameras are not included.

Source: [9to5Mac, 10 December 2026](https://9to5mac.com/2026/12/10/philips-hue-doorbell-and-cameras-just-got-more-useful-with-apple-home/)
Check it on Amazon: [Philips Hue Secure wired camera](https://www.amazon.com/s?k=Philips+Hue+Secure+wired+camera&tag=growandfix20-20)
Read more: [Tapo cameras in Home Assistant with ONVIF](/smart-home/tapo-cameras-home-assistant-onvif/)

4

### [WAGO’s in-wall Matter relays and blind controls are certified for Home Assistant](https://www.home-assistant.io/blog/2026/12/10/wago-joins-works-with-home-assistant/)

WAGO, the German maker of lever wire connectors, joined the Works with Home Assistant programme on 10 December with six Matter devices: a 16 A relay for heavy loads like washing machines and heaters, a two-channel 6 A relay, and a blind control, each in Thread and Wi-Fi versions. The modules sit flush behind existing switches and sockets, so the wall switch keeps working. Certification means tested local control through Home Assistant’s Matter integration, with no cloud and no need for the WAGO app to configure them.

**What it means for you:** This is installer-grade hardware speaking an open standard, which is exactly the direction the smart home should go. The 16 A relay is the interesting one for anyone who wants a washing machine or heater measured and switched from behind the socket. Thread versions need a Thread border router, and the listed models are for Europe. In-wall wiring is electrician territory if you are not sure what you are doing.

Source: [Home Assistant, 10 December 2026](https://www.home-assistant.io/blog/2026/12/10/wago-joins-works-with-home-assistant/)
Read more: [Zigbee vs Wi-Fi vs Matter](/smart-home/zigbee-vs-wifi-vs-matter/)

5

### [Shelly enters ambient lighting with modular Nolu bars and panels](https://essentialinstall.com/news/shelly-nolu-modular-ambient-lighting-offers-16-million-colours-and-smart-home-integration/)

Shelly launched its Nolu ambient lighting line in the UK and Europe on 7 December, starting with two USB-powered sets. Nolu Bars are nine addressable 30 cm LED bars with three colour zones each, at a €100 list price. Nolu Mosaic is ten small hexagon panels, at €55.45 list. Both offer up to 16 million colours, dynamic and music-responsive effects, adhesive mounting, and control by remote or the Shelly app. More products in the range follow in 2027.

**What it means for you:** Shelly gear usually earns its place by being open and local-friendly, so its take on light bars is worth watching. Check the live store price before you order, since listings have differed from the list prices above. Store pages call the range Matter-ready, which is not the same as Matter certified yet, so buy it for what it does today.

Source: [Essential Install, 9 December 2026 (launch 7 December)](https://essentialinstall.com/news/shelly-nolu-modular-ambient-lighting-offers-16-million-colours-and-smart-home-integration/)
Check it on Amazon: [Modular LED light bars](https://www.amazon.com/s?k=modular+LED+light+bars&tag=growandfix20-20)
Read more: [Tapo P110 vs Shelly Plug S Gen3](/smart-home/tapo-p110-vs-shelly-plug-s-gen3/)

6

### [Matic teases a two-armed robot that tidies instead of vacuuming](https://therobotdaily.com/matic-droid-housekeeping-robot-arms/)

Matic, known for its robot vacuum, teased a new machine codenamed Droid on 11 December: a white robot about the size of a small child, with two long arms and a pincer hand, shown picking up a shoe and putting it elsewhere. It is built to tidy toys and clutter, drawing on nine years of Matic’s home navigation work. It is explicitly not a vacuum and does not replace the existing Matic cleaner. A debut is planned at CES in January 2027, with a full reveal and final name in spring 2027.

**What it means for you:** Picking things up is the job robot vacuums have always worked around, so a machine built for tidying is a genuinely new category. For now it is a teaser: no price, no specifications, no shipping date, and no word on how it moves around the house. CES in January should show whether it works outside a demo clip.

Source: [The Robot Daily, 11 December 2026, reporting The Verge](https://therobotdaily.com/matic-droid-housekeeping-robot-arms/)
Check it on Amazon: [Matic robot vacuum](https://www.amazon.com/s?k=Matic+robot+vacuum&tag=growandfix20-20)
Read more: [Best robot vacuums for pet hair](/home-diy/best-robot-vacuums-for-pet-hair/)

Prices and availability change fast in December. Check the product page before you buy, and check Matter support on the box, not just in the announcement.

## About the authors

![Misho, author of GrowAndFix, with his dog Sushi](../../assets/images/imported/misho-author-square.jpg)

### Misho

Hi, I'm Misho. I test smart home gear, garden tools and DIY ideas in my own house and garden in Romania — and I write about what actually works, and what doesn't.

![Sushi, the dog and Chief Garden Inspector of GrowAndFix](../../assets/images/imported/sushi-author-square.jpg)

### Sushi

Chief Garden Inspector. Supervises all lawn tests from the shade. Has never written a word, but the garden has never looked better.
