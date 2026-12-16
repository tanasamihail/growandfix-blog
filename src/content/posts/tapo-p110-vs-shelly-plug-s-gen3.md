---
title: "Tapo P110 vs Shelly Plug S Gen3: Which Smart Plug Is Better for Home Assistant?"
description: "Tapo P110 vs Shelly Plug S Gen3 for Home Assistant: compare local control, energy monitoring, Wi-Fi and Zigbee, and see which plug fits your home."
date: 2026-11-09
updatedDate: 2026-11-11
image: "../../assets/images/imported/tapo-p110-schuko-kaufland-scaled.jpg"
authors: ["misho"]
categories: ["Smart Home"]
slug: "smart-home/tapo-p110-vs-shelly-plug-s-gen3"
---

I run the Tapo P110 at home, metering my washing machine and dishwasher, and I am comparing the Shelly Plug S Gen3 here on its specs and local-control features. The Tapo P110 came first, in a multipack, because I wanted to know what the washing machine and the dishwasher were really costing us per cycle

On paper the two look interchangeable. Both connect over Wi-Fi, both measure energy, both show up in Home Assistant. In practice, they turn out to suit different jobs, with each one better suited to the role it is designed for. Both plugs also took the top spots in my roundup of [the best smart plugs for Home Assistant](/smart-home/best-smart-plugs-for-home-assistant-5-picks-that-actually-earn-their-outlet/), so this piece is about choosing between the two winners rather than finding a winner from scratch.

## At a glance

| Product | Best for | Connectivity | Energy monitoring | Size |
| --- | --- | --- | --- | --- |
| [Tapo P110](https://www.amazon.com/s?k=Tapo+P110+smart+plug+energy+monitoring&tag=growandfix20-20) | Metering several appliances on a budget | Wi-Fi 2.4 GHz, Bluetooth for setup, Matter over Wi-Fi | Yes, power draw and consumption | Wide body, about 72 mm across the face |
| [Shelly Plug S Gen3](https://www.amazon.com/s?k=Shelly+Plug+S+Gen3&tag=growandfix20-20) | Local control, automations on the plug, tight spaces | Wi-Fi 2.4 GHz, Bluetooth, Matter, MQTT, local API | Yes, power draw, voltage and consumption | 44 × 44 mm face, 70 mm deep |

## Tapo P110: the cheap way to meter half the house

Setup runs through the Tapo app and takes a few minutes per plug. From there it appears in Home Assistant through the Tapo integration and reports power draw and total consumption, so it feeds the energy dashboard like any other metered device. Current P110 units also support Matter over Wi-Fi, and some shops list the Matter version as the P110M. In Home Assistant the plain integration is the simpler path and the one I use.

![Flat lay of smart home devices and smartphone](../../assets/images/imported/flat-lay-of-smart-home-devices-and-smartphone-19089175-1024x712.jpg)

The strongest argument for the Tapo is price. It is the budget option of the two, and the multipacks push the cost per plug down further. That changes how you use it. When a plug is cheap, you stop rationing it to one appliance and start metering everything that interests you: the washing machine, the dishwasher, the fridge in the garage, the dehumidifier in the basement. The European version is rated at 16 A, which covers any single appliance in my house without a second thought.

The weaknesses are physical and philosophical. The body is wide. On some double sockets it covers the neighbouring outlet, which is the kind of socket the Shelly’s slimmer body is made for. You also live inside TP-Link’s app for setup and firmware updates, and the plug itself does very little thinking. Schedules and timers exist, but anything clever has to happen in Home Assistant or the app.

Buy the Tapo if you want energy numbers on several appliances and would rather spend the savings on the next project. That describes most rooms in most houses.

[Check price on Amazon](https://www.amazon.com/s?k=Tapo+P110+smart+plug+energy+monitoring&tag=growandfix20-20)

## Shelly Plug S Gen3: small body, deep toolbox

The Shelly’s face measures 44 × 44 mm, small enough that the socket next to it stays usable. The body runs 70 mm deep, so behind furniture that sits flat against the wall you should check the clearance once. Everywhere else the size stops being a topic, which is the point.

Software is where this plug earns its higher price. It has a local web interface built in, so you can open the plug’s own page from a browser on your network and configure everything there. It speaks MQTT and webhooks, stores its schedules on the device, and runs JavaScript scripts on the plug itself. A script on the plug can cut power to a charger once the draw drops below a threshold for ten minutes, and that logic keeps working if Home Assistant is rebooting or the internet is down. The plug also works as a Bluetooth gateway, which can pull BLE temperature sensors from the far end of the house into Home Assistant, well past the range of the Home Assistant box. Matter is supported too, with one catch worth knowing: turning Matter on disables scripting, so Shelly owners in Home Assistant generally use the native Shelly integration and leave Matter off.

The honest downsides: it costs noticeably more per plug than the Tapo, and the rating is 12 A with a 2500 W ceiling for resistive loads. Fine for almost everything, but a big space heater runs close to that ceiling. The LED ring around the button is bright in a dark room. You can dim it or switch it off in the settings.

Buy the Shelly if you want control that stays local, automations that live on the device, or a plug that fits where the Tapo physically cannot.

[Check price on Amazon](https://www.amazon.com/s?k=Shelly+Plug+S+Gen3&tag=growandfix20-20)

## Which one for which job

For a washing machine or dishwasher, where the useful automation is a notification when the cycle ends and a cost figure per wash, I use the Tapo. Higher load rating, lower price, and the job needs nothing smarter.

Behind furniture and on crowded double sockets, the Shelly wins on shape alone. Two Shelly plugs fit where a Tapo would have cost the second outlet.

For rooms far from the Home Assistant box, the Shelly’s Bluetooth gateway mode does quiet work in the background, forwarding sensor readings that would otherwise never arrive.

For a plug that has to react on its own, like cutting power when a load misbehaves, the Shelly’s on-device scripts are the only option of the two. The Tapo always waits for instructions from somewhere else.

## The verdict

If you are buying your first metered plugs for Home Assistant, get the Tapo P110, put them on the appliances you are curious about, and keep the change. If you care about local control, on-device automations, or tight sockets, get the Shelly Plug S Gen3 and pay the difference once.

The split setup is the one to buy: Tapo plugs meter the big appliances, Shelly plugs live in the tight spots and anywhere the plug needs to make its own decisions. Both are designed to be boring in daily use, which for a device that sits between the wall and a washing machine is high praise.

## FAQ

### Do I need a hub for either plug?

No. Both connect straight to your Wi-Fi network. Matter needs a controller on the network, and Home Assistant can act as one, but neither plug needs Matter to work well in Home Assistant. The Tapo uses Bluetooth only during setup, and the Shelly uses it for setup and its gateway mode. If you are weighing a Zigbee setup instead, our guide to [Zigbee vs Wi-Fi vs Matter](/smart-home/zigbee-vs-wifi-vs-matter/).

### Can they run a washing machine or a space heater?

A washing machine is fine on either one. For heaters, watch the ratings: the European Tapo P110 is rated at 16 A, the Shelly at 12 A and 2500 W for resistive loads. A 2500 W heater sits exactly at the Shelly’s ceiling, so give that job to the Tapo, and avoid running any smart plug at its maximum for hours at a time.

### What still works when the internet goes down?

More than you might expect. The Shelly keeps its schedules, scripts and local control, and Home Assistant still reaches it over your network. The Tapo also keeps responding to Home Assistant locally through the integration. What stops is remote control from the phone apps while you are away from home.

### Do both plugs feed the Home Assistant energy dashboard?

Yes. Both report live power draw and accumulated energy, so each appliance can be added as an individual device in the energy dashboard and tracked over days and months. That per-appliance history is where the interesting discoveries hide. In my case it was a garage fridge drawing far more than a ten-year-old fridge should.

### Keep reading

- [Best Smart Plugs for Home Assistant: 5 Picks That Actually Earn Their Outlet](/smart-home/best-smart-plugs-for-home-assistant-5-picks-that-actually-earn-their-outlet/)
- [Zigbee vs Wi-Fi vs Matter: Which Smart Home Protocol Should You Buy Into?](/smart-home/zigbee-vs-wifi-vs-matter/)

## About the authors

![Misho, author of GrowAndFix, with his dog Sushi](../../assets/images/imported/misho-author-square.jpg)

### Misho

Hi, I'm Misho. I test smart home gear, garden tools and DIY ideas in my own house and garden in Romania — and I write about what actually works, and what doesn't.

![Sushi, the dog and Chief Garden Inspector of GrowAndFix](../../assets/images/imported/sushi-author-square.jpg)

### Sushi

Chief Garden Inspector. Supervises all lawn tests from the shade. Has never written a word, but the garden has never looked better.
