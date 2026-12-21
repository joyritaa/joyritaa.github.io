---
title: "Template: Retired machine write-up"
date: 2026-12-19
summary: "A sample CTF write-up showing the methodology layout: recon, enumeration, foothold, privilege escalation and lessons. The machine is fictional and no flags are published."
category: CTF & Machines
tags:
  - template
  - linux
  - privilege-escalation
platform: Hack The Box
difficulty: Easy
machineStatus: Retired
tlp: CLEAR
attack:
  - T1190
  - T1548.001
tools:
  - nmap
  - ffuf
  - linpeas
draft: false
---

> **This is a sample post.** Only publish write-ups for **retired** machines, and never include flags. Any post you mark as **Active** stays hidden from the live site automatically.

## Summary

| | |
| --- | --- |
| **Machine** | *ExampleBox* (fictional) |
| **OS** | Linux |
| **Foothold** | Outdated CMS with a known remote-code-execution bug |
| **Privilege escalation** | Misconfigured SUID binary |

## Reconnaissance

```bash
nmap -sC -sV -p- --min-rate 2000 -oN nmap/full 10.10.10.10
```

Explain what you found and what stood out.

## Enumeration

```bash
ffuf -u http://10.10.10.10/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt
```

## Foothold

Describe how you got a shell. Reference the CVE or technique, not a copy-paste exploit.

## Privilege escalation

```bash
find / -perm -4000 -type f 2>/dev/null
```

## Flags

*Redacted, as always.*

## Defender's view

What would have caught this? Which log, alert or hardening step would have stopped each stage? This section is what turns a CTF write-up into purple-team evidence.

## Lessons learned
