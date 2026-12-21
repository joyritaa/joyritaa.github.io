// Rehype plugin: automatically defang indicators of compromise.
//
// Only content under a heading that mentions "IOC", "Indicators" or "Indicators of compromise"
// is changed, until the next heading of the same or higher level. Inside that section:
//   https://evil.com/x  → hxxps://evil[.]com/x
//   198.51.100.23       → 198.51.100[.]23
//   bad@evil.com        → bad[@]evil[.]com
// and links are turned into plain text, so nobody can click a live IOC by accident.
// Everything else in your post (references, commands, other code) is left alone.

const HEADING = /^h([1-6])$/;
const IOC_TITLE = /\b(iocs?|indicators?)\b/i;

const textOf = (node) =>
  node.type === 'text' ? node.value : (node.children || []).map(textOf).join('');

export function defang(str) {
  if (!str || str.includes('[.]') || str.includes('hxxp')) return str;
  return str
    .replace(/\bhttp(s?):\/\//gi, (_, s) => `hxxp${s}://`)
    .replace(/\bftp:\/\//gi, 'fxp://')
    .replace(/([A-Za-z0-9._%+-])@([A-Za-z0-9-]+\.)/g, '$1[@]$2')
    // IPv4: bracket the last dot
    .replace(/\b(\d{1,3}\.\d{1,3}\.\d{1,3})\.(\d{1,3})\b/g, '$1[.]$2')
    // Domains / hostnames: bracket the dot before the last label (TLD)
    .replace(/\b((?:[A-Za-z0-9-]+\.)*[A-Za-z0-9-]*[A-Za-z][A-Za-z0-9-]*)\.([A-Za-z]{2,24})\b/g, (m, host, tld) => {
      if (/^\d+$/.test(tld)) return m;
      return `${host}[.]${tld}`;
    });
}

function transform(node) {
  if (node.type === 'text') {
    node.value = defang(node.value);
    return node;
  }
  if (node.type === 'element' && node.tagName === 'a') {
    // unwrap the link: keep its (defanged) text only
    return { type: 'element', tagName: 'span', properties: { className: ['ioc'] }, children: (node.children || []).map(transform) };
  }
  if (node.children) node.children = node.children.map(transform);
  return node;
}

export default function rehypeDefang() {
  return (tree) => {
    const walk = (parent) => {
      if (!parent.children) return;
      let iocLevel = 0; // 0 = not inside an IOC section
      parent.children = parent.children.map((child) => {
        const m = child.type === 'element' && child.tagName.match(HEADING);
        if (m) {
          const level = Number(m[1]);
          if (iocLevel && level <= iocLevel) iocLevel = 0;
          if (!iocLevel && IOC_TITLE.test(textOf(child))) iocLevel = level;
          return child;
        }
        if (iocLevel) return transform(child);
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
