---
title: "How to Add Tapo Cameras to Home Assistant with ONVIF (Local, No Cloud)"
description: "Add Tapo cameras to Home Assistant with ONVIF, locally and without the cloud: set up a camera account, reserve an IP and add the ONVIF integration."
date: 2026-11-11
updatedDate: 2026-11-19
image: "../../assets/images/imported/pexels-photo-96612.jpg"
authors: ["misho"]
categories: ["Smart Home"]
slug: "smart-home/tapo-cameras-home-assistant-onvif"
---

Short answer first: yes, Tapo cameras work in Home Assistant, and you do not need the Tapo cloud to do it. The ONVIF integration pulls the live stream straight from the camera over your home network. You get the live view, snapshots, and, depending on your model, a few extra entities like motion-related sensors or pan and tilt controls. What you do not get is everything the Tapo app keeps for itself: cloud recordings, the app’s own timeline, and some detection settings still live in the app. For most people that trade is worth it. Your cameras land on the same dashboard as your lights and plugs, and the video never has to leave your house.

This is the setup running at my place. Home Assistant sits on a small mini PC, and the Tapo cameras talk to it locally. No port forwarding, no sharing the cameras with third-party cloud services. The whole job takes about ten minutes per camera, and most of it is one setting people miss.

## What you need

- A [Tapo camera](https://www.amazon.com/s?k=Tapo+camera&tag=growandfix20-20) already set up in the Tapo app and connected to your home Wi-Fi
- Home Assistant running on the same network as the camera
- The camera’s IP address (shown in the Tapo app under the camera’s device settings, or in your router’s list of connected devices)
- A few minutes in your router settings, to reserve that IP address so it never changes

One thing to know before you start: the username and password Home Assistant asks for are not your Tapo account login. They are a separate “camera account” you create inside the Tapo app, per camera. That is step one, and it is the step almost every failed setup skipped.

![White building wall with visible security camera against a clear blue sky](../../assets/images/imported/white-building-wall-with-visible-security-camera-against-a-clear-blue-sky-11109946-683x1024.jpg)

## Step by step

### 1\. Create the camera account in the Tapo app

Open the Tapo app, pick the camera, and go into its settings. Under Advanced Settings there is an option called Camera Account. Create a username and password there. Pick something you can type twice without swearing, because Home Assistant will ask for exactly these credentials, and a typo here looks exactly like a broken camera later. This account authorizes ONVIF and RTSP access on the camera itself. Without it, the camera refuses to talk to anything that is not the Tapo app.

### 2\. Reserve the camera’s IP address

Cameras are happiest when their address never moves. Log into your router and set a DHCP reservation for the camera, so it always gets the same IP. This takes two minutes and saves you the classic mystery fault: everything works for a week, then the camera vanishes from Home Assistant because the router handed it a new address after a reboot. The point is simply that the address stays fixed.

### 3\. Add the ONVIF integration in Home Assistant

In Home Assistant, go to Settings, then Devices & Services, then Add Integration, and search for ONVIF. Home Assistant may discover the camera on its own. If it does, select it and confirm. If it does not, set it up manually and enter the camera’s IP address and port 2020. That is the port Tapo cameras use for ONVIF; the RTSP stream itself uses port 554, but the integration handles that part once it can log in. When asked, enter the username and password from the camera account you created in step one, not your Tapo cloud login. Give the camera a clear name at this point, something like “Front yard” rather than a model number, because that name is what you will see on your dashboard.

### 4\. Check the entities

Once the integration is added, open the camera’s device page in Home Assistant and look at what showed up. At minimum you should see the camera entity itself, with a live stream. Depending on your model, there may also be sensors or controls for things like motion or movement of the camera head. Open the live view, walk in front of the camera, and confirm the image keeps up. Then add the camera to a dashboard and you are done. Repeat for each camera; after the first one, the rest go quickly.

## What works over ONVIF, and what stays in the Tapo app

In Home AssistantStays in the Tapo app

The live stream is the main thing, and it works well. You can view it on your dashboards, use still snapshots, and build automations around the entities Home Assistant exposes. Depending on your model, you may also get pan and tilt controls or sensor entities you can trigger automations from.

The honest limits: anything tied to TP-Link’s own services stays in their app. Cloud clips are the obvious one. Some detection settings are only adjustable in the Tapo app too, and firmware updates run through the app as well. So the Tapo app does not get deleted from your phone; it just stops being the place you check your cameras day to day. Recording to a card in the camera, if your model supports it, keeps working as it did.

## Troubleshooting

**Home Assistant cannot find the camera.** Check that the camera and Home Assistant are on the same network and that the live view works in the Tapo app. If discovery fails, add it manually with the IP address and port 2020. A wrong port or a different network segment are the usual causes.

**It asks for credentials and rejects them.** You are probably entering your Tapo account password. The integration wants the camera account from Advanced Settings in the app. Create it there first, then use exactly that username and password.

**The stream worked, then broke days later.** The camera’s IP address almost certainly changed. This is the DHCP problem from step two. Reserve the address in your router, update the integration if the address already moved, and the fault goes away for good.

**The picture loads but stutters badly.** Look at the Wi-Fi signal where the camera is mounted, not at Home Assistant. A camera talking through two walls will struggle in any app. A [mesh point](https://www.amazon.com/s?k=mesh+WiFi+point&tag=growandfix20-20) near the camera fixes more of these than any setting does.

## A short note on privacy

The reason to bother with ONVIF at all is control. The stream travels between the camera and your own Home Assistant box, inside your own network. There is no need to open ports on your router, and no reason to share the cameras into another company’s cloud just to see your own front yard. If you want to check your cameras from outside the house, do it through Home Assistant’s own secure remote access, not by exposing the cameras themselves. The same logic decides every device in the house: cameras stay on Wi-Fi because video needs bandwidth, while battery sensors belong on a low-power mesh. Our guide to [Zigbee vs Wi-Fi vs Matter](/smart-home/zigbee-vs-wifi-vs-matter/).

## FAQ

### Do I need a Tapo Care subscription for this?+

No. ONVIF access is a feature of the camera on your local network. A subscription covers TP-Link’s cloud storage, which this setup does not use.

### Will the camera still record to its [memory card](https://www.amazon.com/s?k=microSD+card&tag=growandfix20-20)?+

Yes, if your model has a card in it and recording is switched on in the Tapo app. Home Assistant viewing the stream does not change what the camera records locally.

### Can I add more than one Tapo camera?+

Yes. Each camera is added the same way, with its own IP reservation and its own entry in the integration.

### Does this work with the camera on a guest network?+

Usually not. Home Assistant needs to reach the camera directly, so both belong on the same network. A guest network that isolates devices blocks exactly the connection you are trying to make.

### What if my model shows fewer entities than a friend’s camera?+

That is expected. What ONVIF exposes varies by model. The live stream is the common baseline; extra sensors and controls appear only when the camera reports them.

If your cameras are in, the natural next step is tying them into the rest of the house: lights that react, plugs that report what they use, one dashboard for all of it. The plugs side of that setup is covered in [our smart plugs guide](/smart-home/best-smart-plugs-for-home-assistant-5-picks-that-actually-earn-their-outlet/).

### Keep reading

- [Zigbee vs Wi-Fi vs Matter: Which Smart Home Protocol Should You Buy Into?](/smart-home/zigbee-vs-wifi-vs-matter/)
- [Tapo P110 vs Shelly Plug S Gen3: Which Smart Plug Is Better for Home Assistant?](/smart-home/tapo-p110-vs-shelly-plug-s-gen3/)

## About the authors

![Misho, author of GrowAndFix, with his dog Sushi](../../assets/images/imported/misho-author-square.jpg)

### Misho

Hi, I'm Misho. I test smart home gear, garden tools and DIY ideas in my own house and garden in Romania — and I write about what actually works, and what doesn't.

![Sushi, the dog and Chief Garden Inspector of GrowAndFix](../../assets/images/imported/sushi-author-square.jpg)

### Sushi

Chief Garden Inspector. Supervises all lawn tests from the shade. Has never written a word, but the garden has never looked better.
