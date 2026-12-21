---
title: "Template: How I structure a breach analysis"
date: 2026-12-21
summary: "A sample post showing the layout I use for breaking down a public breach. Every company, indicator and date here is fictional. Replace this post with your first real write-up."
category: Breach Analysis
tags:
  - template
  - credential-stuffing
  - incident-response
severity: High
tlp: CLEAR
attack:
  - T1110.004
  - T1090.003
  - T1078
draft: false
---

> **This is a sample post.** "ExampleCorp" and all indicators below are fictional and use reserved documentation addresses. Delete this post, or tick **Draft**, once you publish your own.

## TL;DR

ExampleCorp, a fictional online retailer, disclosed that attackers accessed around 40,000 customer accounts by reusing passwords leaked in older, unrelated breaches. No payment card data was exposed, but saved addresses and order history were. The root cause was a login endpoint with no rate limiting and no multi-factor authentication.

## Timeline

| Date (UTC) | Event |
| --- | --- |
| 2026-11-02 | First spike in failed logins from residential proxy ranges |
| 2026-11-09 | Customers report unrecognised orders on social media |
| 2026-11-10 | ExampleCorp forces password resets and enables bot protection |
| 2026-11-14 | Public disclosure and regulator notification |

## What happened

Explain the incident in plain language for a non-specialist reader first, then go deeper.

## Attack chain

1. **Initial access**: automated login attempts using combo lists from earlier breaches.
2. **Evasion**: requests spread across thousands of residential proxy IPs to stay under per-IP thresholds.
3. **Actions on objective**: gift-card purchases with stored payment tokens, and export of personal data.

## Indicators of compromise

| Type | Indicator | Notes |
| --- | --- | --- |
| IPv4 | `203.0.113.45` | Proxy exit node (documentation range) |
| User-Agent | `Mozilla/5.0 (X11; Linux x86_64) python-requests/2.x` | Mismatched UA string |
| Domain | `login-examplecorp.example` | Look-alike phishing domain |

## MITRE ATT&CK mapping

| Tactic | Technique | ID |
| --- | --- | --- |
| Credential Access | Brute Force: Credential Stuffing | T1110.004 |
| Defense Evasion | Proxy: Multi-hop Proxy | T1090.003 |
| Initial Access | Valid Accounts | T1078 |

## Detection & mitigation

A simple detection idea for failed-login bursts across many IPs against many accounts:

```sql
SELECT date_trunc('minute', ts) AS minute,
       count(*)                 AS failures,
       count(DISTINCT src_ip)   AS ips,
       count(DISTINCT username) AS users
FROM auth_logs
WHERE outcome = 'failure'
GROUP BY 1
HAVING count(DISTINCT username) > 200
ORDER BY 1;
```

- Enforce MFA, or at least offer passkeys.
- Check new passwords against known-breached password lists.
- Rate-limit by account and device fingerprint, not only by IP.

## Lessons learned

What should other organisations take away from this incident?

## References

- Link to the official disclosure
- Link to news coverage or researcher analysis
