---
title: "Template: Investigating a suspicious PowerShell alert"
date: 2026-12-20
summary: "A sample investigation write-up from a home lab, showing how to document scope, evidence, analysis and findings. Everything here is fictional."
category: Incident Response & Hunting
tags:
  - template
  - dfir
  - powershell
  - home-lab
severity: Medium
tlp: CLEAR
attack:
  - T1566.001
  - T1204.002
  - T1059.001
tools:
  - Sysmon
  - CyberChef
  - Elastic
draft: false
---

> **This is a sample post.** It shows one way to document an investigation. Replace it with your own.

## Scope

- **Trigger:** EDR alert for an encoded PowerShell command on `WS-LAB-07` (a lab machine).
- **Question:** Was this malicious, and if so, what did it do?
- **Data sources:** Sysmon logs, PowerShell script-block logs (Event ID 4104), and proxy logs.

## Evidence

The process-creation event (Sysmon Event ID 1):

```text
ParentImage: C:\Program Files\Microsoft Office\root\Office16\WINWORD.EXE
Image:       C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
CommandLine: powershell -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBi...
```

A Word document spawning PowerShell with `-enc` is a strong signal on its own.

## Analysis

Decoding the payload:

```powershell
$enc = 'SQBFAFgAIAAoAE4AZQB3AC0ATwBi...'
[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($enc))
```

Walk through what you found, step by step, including the dead ends. Readers learn as much from those as from the answer.

## Findings

| # | Finding | Confidence |
| --- | --- | --- |
| 1 | Macro-enabled document launched an encoded download cradle | High |
| 2 | Second stage fetched from `198.51.100.23` (documentation range) | High |
| 3 | No evidence of lateral movement | Medium |

## Recommendations

- Block Office applications from creating child processes (Attack Surface Reduction rule).
- Turn on PowerShell script-block logging everywhere.

## What I learned

A short reflection: what would you do differently next time?
