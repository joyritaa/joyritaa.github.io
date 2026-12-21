---
title: "Template: Kerberoasting, attacked and detected"
date: 2026-12-21
summary: "A sample purple-team case study: run the attack in a home lab, capture the telemetry, write a detection rule, and confirm it fires. The lab and all names are fictional."
category: Attack & Detect
tags:
  - template
  - active-directory
  - kerberos
  - sigma
severity: High
tlp: CLEAR
attack:
  - T1558.003
tools:
  - Impacket
  - Splunk
  - Sigma
draft: false
---

> **This is a sample post.** It shows the attack → telemetry → detection → validation layout. Replace it with your own lab work.

## Objective

Show that a Kerberoasting attack against a lab domain can be detected from domain controller logs alone, with an acceptable false-positive rate.

## Lab setup

| Host | Role | Telemetry |
| --- | --- | --- |
| `DC01` | Windows Server domain controller (`lab.local`) | Security log, forwarded to Splunk |
| `KALI` | Attacker | n/a |
| `SPLUNK` | SIEM | Receives Windows events |

Add your network diagram here (upload it with the image button).

## Red: the attack

Request service tickets for accounts that have a Service Principal Name, then try to crack them offline:

```bash
impacket-GetUserSPNs lab.local/lowpriv:'<password>' -dc-ip 10.0.0.10 -request -outputfile spn_hashes.txt
hashcat -m 13100 spn_hashes.txt wordlist.txt
```

## The telemetry

Each request creates **Event ID 4769** ("A Kerberos service ticket was requested") on the domain controller. The giveaway is RC4 encryption (`0x17`) being requested for a user account rather than a computer account.

## Blue: the detection

```yaml
title: Possible Kerberoasting - RC4 service ticket requested
status: experimental
logsource:
  product: windows
  service: security
detection:
  selection:
    EventID: 4769
    TicketEncryptionType: '0x17'
    Status: '0x0'
  filter_machine_accounts:
    ServiceName|endswith: '$'
  filter_krbtgt:
    ServiceName: 'krbtgt'
  condition: selection and not 1 of filter_*
level: medium
tags:
  - attack.credential-access
  - attack.t1558.003
```

## Validation

| Test | Expected | Result |
| --- | --- | --- |
| Run the attack | Alert fires | ✅ |
| Normal user logons for an hour | No alert | ✅ |
| Service account with legacy RC4 only | Alert fires (known false positive) | ⚠️ Tuned with an allow-list |

## Hardening

- Use long, random passwords (or gMSAs) for service accounts.
- Disable RC4 for Kerberos where possible.

## What I learned

Write a short reflection on both sides: what made the attack work, and what made it catchable.
