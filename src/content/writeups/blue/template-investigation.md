---
title: WHAT YOUR WEBSITE  TELLS ATTACKERS BEFORE THEY EVEN TRY
date: 2026-12-20
updated: ''
summary: A sample investigation write-up from a home lab, showing how to hide files that might be exposed
category: Home Lab
tags:
  - Internal CTF
  - Exposed Files using curl
  - Bash
severity: Medium
tlp: CLEAR
attack:
  - T1594
  - T1592.002
  - T1552
tools:
  - Curl
repo: ''
cover: /uploads/Cover 1200 x 630@1x.png
draft: false
---

### WHAT DOES YOUR SITE REVEAL?

A website can give away its database without anyone breaking in. Sometimes all it takes is reading what the site already publishes.

I saw this first-hand in a security lab built around a small, fictional online shop. With nothing but `curl`, a command-line tool for requesting web pages, I followed a trail from a public text file to the location of the shop’s database backup. Here is what to look for, and how to close the gaps on your own site.

## Five places websites leak information

Try these commands only on sites you own or have permission to test. Replace `example.com` with your own domain.

### 1. robots.txt

This file asks search engines not to crawl certain pages. It is public, and it blocks no one. If it lists a secret admin folder, it has just told everyone where that folder is.

```plain
curl https://example.com/robots.txt
```

### 2. Response headers

Every reply from a web server carries headers, and the `Server` header often names the software and its version. An attacker can compare that version with lists of known flaws.

```plain
curl -I https://example.com/
```

### 3. Comments in the page source

HTML comments don’t appear on the page, but anyone can read them in the source. A forgotten to-do note can point straight to a file that was never meant to be public.

```plain
curl -s https://example.com/ | grep -n '<!--'
```

### 4. Debug output

Debug mode helps developers during testing. Left on in a live site, it can expose tokens and internal details. Check headers as well as page content, because browsers don’t show headers by default.

```plain
curl -i https://example.com/api/health
```

Your health check may live at a different address.

### 5. Backups in the web folder

A file inside a site’s public folder can usually be downloaded by anyone who knows its name. A database backup is the worst case, because it may hold customer details, orders and password hashes.

```plain
curl -I https://example.com/backup/database.sql
```

A `200` response means the file is available. A 404 on the folder itself proves little: the server may only be refusing to list what’s inside.

## Small leaks add up

The biggest lesson for me was how the leaks connected. A comment in the home page named a notes file. The notes file was still online, and it gave away the admin folder, the health check and the exact name of the database backup.

None of those steps needed a password or a special hacking tool. Each one only needed someone to read the previous clue. That’s why a “harmless” comment deserves fixing too.

## How to fix an exposed backup

Move the file out of the public folder. Deleting its line from robots.txt doesn’t help, because the file is still there for anyone who has the address.

1. **Move it somewhere private.** Use your own paths here:

```plain
sudo mkdir -p /root/backups
sudo chmod 700 /root/backups
sudo mv /var/www/example/backup/database.sql /root/backups/
```

2. **Fix the job that creates it.** If a nightly task saves backups to the public folder, the file will be back tomorrow. Change where the task saves.
3. **Test it.** The backup address should return 404, and your home page should still return 200.
4. **Assume it was copied.** Change any passwords and keys stored in the backup, and check your access logs for downloads. If it held personal data, find out whether you must notify anyone.

## A quick checklist for your own site

- robots.txt names no sensitive folders
- Admin pages need a login, not just a hard-to-guess address
- The `Server` header shows no version number
- Page source has no internal notes or to-do comments
- Debug mode is off on the live site
- Backups are stored outside the public folder

Start with the backups, since that leak can do the most damage. Then spend ten minutes reading your own site the way a stranger would.
