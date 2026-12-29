# Chrome Web Store listing: Conversation Shelf

Everything the dashboard asks for, ready to paste the day the developer registration is granted. Field limits and image sizes were read on developer.chrome.com (docs/webstore/images, best-listing, cws-dashboard-listing, cws-dashboard-privacy and the user data FAQ) on 28 December 2026. The images in this folder are rendered by `scripts/make-store-assets.mjs` from the test fixtures on a plain, unbranded page layout; they are not screenshots of the live sites. Before submission the owner may prefer to retake them on the real sites with the extension loaded unpacked.

## Name

Conversation Shelf

## Summary

Folders, search and Markdown export for your ChatGPT, Claude and Gemini conversations. Everything stays on your device.

## Detailed description

Conversation Shelf adds a small panel to ChatGPT, Claude and Gemini that lists your conversations, lets you file them into folders, searches their titles and the messages you have opened, and exports any of them to Markdown. It runs entirely in your browser: nothing is sent to a server, there is no account and no sign-up.

What it does

- Lists the conversations the page already links to, marks the one you are in, and keeps up as the site adds or renames them.
- Folders: create, rename and delete, file a conversation from a drop-down, and filter the list by folder or by what is still unfiled.
- Search: type a word and the shelf matches titles and the text of every conversation you have opened while the shelf was on, with a snippet showing the match. A counter says how many conversations are searchable, and a Clear button forgets the stored text.
- Export: the open conversation as a Markdown file with You and Assistant labels, or a whole folder as a zip of Markdown files.

What it does not do

- It cannot see conversations the site does not link to on the page, and it cannot read the messages of a conversation you have not opened; the sites do not expose them.
- It does not sync between devices, and it does not change anything on the sites.

Privacy

Folders, filing and the search text live in the extension's own storage on your device, kept separately for each site. Nothing is transmitted, no analytics are collected, and uninstalling the extension removes everything it stored. The only permission requested is storage, and the extension runs only on chatgpt.com, chat.openai.com, claude.ai and gemini.google.com.

Conversation Shelf is independent and is not affiliated with OpenAI, Anthropic or Google.

## Category and language

Category: Productivity (Tools). Language: English.

## Images in this folder

- `icon-128.png`: store icon, 128 by 128 PNG, 96 pixel artwork with 16 pixels of transparent padding on each side, no border, as the images page asks.
- `screenshot-1-folders.jpg` to `screenshot-4-gemini.jpg`: four screenshots at 1280 by 800, full bleed, square corners (the page allows one to five).
- `promo-small-440x280.jpg`: small promo tile, optional, 440 by 280.
- `promo-marquee-1400x560.jpg`: marquee promo tile, optional, 1400 by 560.

## Privacy practices tab

Single purpose: organise, search and export the user's own conversations on ChatGPT, Claude and Gemini from a panel shown on those sites.

Permission justifications

- `storage`: keeps the user's folders, which conversation is in which folder, the locally built search index (titles and capped message text of conversations the user opened) and the panel's collapsed state, per site, on the device.
- Host access to chatgpt.com, chat.openai.com, claude.ai and gemini.google.com (content scripts): the panel has to read each site's own conversation links and the text of the open conversation to list, search and export them; it runs on no other site.

Remote code: none. All code ships in the package; nothing is loaded from a server.

Data usage disclosure: the extension handles website content (conversation titles and the text of conversations the user opens) and stores it locally on the device. It is not transmitted off the device, not sold, not used for purposes unrelated to the single purpose, not used to determine creditworthiness or for lending. The certification of compliance with the limited use policy can be ticked truthfully.

Privacy policy URL: the text is in `privacy-policy.md` in this folder. It has to be hosted at a public URL before submission; the tool site can serve it as a static page once its domain is live (see APPROVALS.md), or any public page the owner controls will do.

Homepage and support URLs (optional): the tool site's page for the extension, once live.
