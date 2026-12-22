---
title: WHAT A PENTEST WITH NO CRITICAL FINDINGS TAUGHT ME
date: 2026-12-21
updated: ''
summary: A post about my pentesting experience. Every company detail here is undisclosed. For informational purposes
category: Notes
tags:
  - Vulnerability Assessment
  - Penetration testing
severity: Informational
tlp: CLEAR
attack:
  - T1078
tools: []
repo: ''
cover: /uploads/pasted-image-1797964380247.png
draft: false
---

## **PENTESTING: No Findings...??**

"No critical or high findings" can sound like a boring result. It wasn't. These are my notes from a recent authorised test of an internal business web application. Identifying details have been removed.

### **The setup**

The test had two phases:

_External, black-box: no account, no source code, no inside knowledge. What can a stranger on the internet see or do?_

_Internal, grey-box: signed in as an ordinary staff user. What can an employee reach that they shouldn't?_

It was a live production system, so the rules were strict: written authorisation, agreed hours, low request rates, and no changes to real records. I followed the OWASP Web Security Testing Guide and mapped findings to the OWASP Top 10.

#### **Phase 1: Outside looking in**

I started with reconnaissance: DNS and email security records, certificate transparency logs, a full TCP port scan, TLS configuration and security headers. Then I tested what was reachable without signing in, including login, password reset, redirects, cross-origin rules and the image-processing endpoint.

Much of it held up well:

- Login errors were generic, so they didn't reveal which accounts exist.
- Requests from foreign origins were rejected.
- Redirect parameters couldn't send users to an external site.
- The image endpoint refused external and internal URLs, closing off a common route to server-side request forgery (SSRF).

Recording what works matters too. It tells the owner which controls to keep.

The top finding wasn't in the app

The most serious issue was on the server. The remote login service, accepted passwords and offered that option for root, the account with full control.

I didn't try any passwords, so I can't say whether root had a usable one. The open path was the finding: a guessed or leaked password could bypass every control in the application.

The usual hardening looks like this:

```plain
PermitRootLogin prohibit-password
```

```plain
PasswordAuthentication no
```

```plain
KbdInteractiveAuthentication no
```

Add rate limiting, and restrict access to known addresses where possible. Before applying it, confirm that key-based login works in a second session, or you may lock yourself out.

> Lesson: a secure application on a weakly configured server is still at risk.

##### **A missing safety net**

The site's Content Security Policy (CSP) was mostly strong, but it allowed 'unsafe-inline' scripts. A CSP tells the browser which scripts it may run. Allowing inline ones means that if someone later finds a script injection bug, the browser is less likely to stop it.

I hadn't confirmed any injection, so I rated it Low. The fix is to use per-request nonces or hashes, then remove 'unsafe-inline'.

> Lesson: rate what you can demonstrate, and explain what it could become.

#### **Phase 2: Inside as a normal user**

When 200 OK isn't a breach

I typed admin URLs straight into the browser as a staff user, and they returned 200 OK. It's tempting to write "broken access control, High" at that point.

But a status code only says that the server responded, not what it sent. The page data I decoded held no admin records, only an empty shell. I reported it as informational, with a recommendation to enforce the role check on the server and return a 403 or redirect. Otherwise, one careless future change could turn an empty page into a leak.

> Lesson: look at the response body before deciding severity.

##### Reading what the page doesn't show

Modern JavaScript frameworks often send structured data along with the visible page. Decoding it shows what the browser actually received, which can be more than the interface displays.

The names of admin functions were also visible in the JavaScript files. That's common, and not a vulnerability in itself. The real question is whether the server checks the caller's role every time one is called. Hiding a button is not access control.

> Lesson: the interface is a suggestion. The server is the boundary.

#### 

#### **The finding I withdrew** 

An automated check reported that staff could see project budgets, which would have been a significant finding.

When I checked manually, the budget fields were empty. The tool had matched the words "GREEN" and "RED", which were project status colours. I withdrew the finding and recorded why.

> Lesson: tools produce leads, and testers produce findings. One false positive can make a reader doubt everything else in the report.

#### **What I didn't test**

- I avoided anything that would change live data, and I had only one account. That left real gaps:
- Replaying admin actions from a staff session
- Accessing other users' records across every record type
- Stored script injection
- File uploads
- Approval flows and other business logic
- Account lockout and rate limiting

Serious bugs often live in exactly these places. I listed each gap with the reason and a recommended next step, because "no criticals found" is misleading without "here's what I didn't check".

What I'd do differently

- Ask for a staging environment, so that tests that change data are safe to run.
- Request two accounts per role. Testing whether one user can reach another's data is difficult with only one.
- Prepare dummy records before the test window opens.
- Check my tools on day one, so that missing scanners don't become coverage gaps.
- Capture evidence as I go, and confirm each screenshot proves the claim beside it.

#### **A checklist to borrow**

1. [ ] Is the scope and authorisation in writing?
2. [ ] Have I manually verified every automated result?
3. [ ] Does the evidence prove the claim?
4. [ ] Is the severity based on what I demonstrated?
5. [ ] Can someone else reproduce it from my steps?
6. [ ] Does every fix include a way to check it worked?
7. [ ] Have I listed what I didn't test, and why?

#### **Final thought**

A good pentest report isn't measured by how many criticals it contains. It's measured by whether the reader knows what to fix first, what is already working, and what nobody has checked yet.
