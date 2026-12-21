// The site's structure: three team tracks plus field notes.
// Category names must match the "category" options in public/admin/config.yml.

export const TRACKS = {
  red: {
    label: 'Red Team',
    kicker: 'Offensive',
    blurb: 'Breaking things on purpose: methodology, findings and the tools I build.',
    categories: {
      'CTF & Machines': 'Retired Hack The Box and TryHackMe machines: recon, enumeration, exploitation, privilege escalation.',
      'Vulnerability Assessment': 'Sanitised, executive-ready reports with CVSS ratings, impact and remediation steps.',
      'Tools & Scripts': 'Python and Bash tooling for enumeration, payload generation and Active Directory auditing.',
    },
  },
  blue: {
    label: 'Blue Team',
    kicker: 'Defensive',
    blurb: 'Seeing the attack, catching it, and responding to it.',
    categories: {
      'Home Lab': 'How my lab is built and segmented: Splunk, Elastic, Wazuh, Sysmon and friends.',
      'Detection Engineering': 'Sigma, YARA and Suricata/Snort rules mapped to MITRE ATT&CK.',
      'Incident Response & Hunting': 'Investigating phishing, sandboxed malware, Windows event logs and PCAPs.',
    },
  },
  purple: {
    label: 'Purple Team',
    kicker: 'Both worlds',
    blurb: 'Attack it, capture the telemetry, write the detection, and document both sides.',
    categories: {
      'Attack & Detect': 'End-to-end case studies, from attack simulation through SIEM/EDR telemetry to a working detection.',
    },
  },
  notes: {
    label: 'Field Notes',
    kicker: 'In the news',
    blurb: 'Breakdowns of public breaches as they happen, and shorter notes.',
    categories: {
      'Breach Analysis': 'What happened in public incidents, how attackers got in, and what defenders can learn.',
      Notes: 'Shorter notes, references and things I am learning.',
    },
  },
} as const;

export type Track = keyof typeof TRACKS;
export const TRACK_KEYS = Object.keys(TRACKS) as Track[];

export const CATEGORIES = [
  'CTF & Machines',
  'Vulnerability Assessment',
  'Tools & Scripts',
  'Home Lab',
  'Detection Engineering',
  'Incident Response & Hunting',
  'Attack & Detect',
  'Breach Analysis',
  'Notes',
] as const;

export type Category = (typeof CATEGORIES)[number];

export function trackOf(category: string): Track {
  for (const key of TRACK_KEYS) {
    if (category in TRACKS[key].categories) return key;
  }
  return 'notes';
}
