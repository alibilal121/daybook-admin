// richtext.js — minimal inline formatting for lesson text.
// Syntax:  **bold**  *italic*  <u>underline</u>  `code`  [label](url)
// Output:  React fragments with proper <strong>, <em>, <a>, etc.

import React from 'react';

// Parse markdown-like text into React nodes. Safe — no HTML injection.
export function renderRichText(text) {
  if (!text) return null;

  // Order matters: longest / most specific patterns first
  const patterns = [
    // [label](url)  → <a>
    {
      re: /\[([^\]]+)\]\(([^)\s]+)\)/g,
      render: (m, key) => (
        <a
          key={key}
          href={m[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline hover:text-blue-800"
        >
          {m[1]}
        </a>
      ),
    },
    // `code`
    {
      re: /`([^`]+)`/g,
      render: (m, key) => (
        <code key={key} className="px-1 py-0.5 rounded bg-zinc-100 text-[0.9em] font-mono">
          {m[1]}
        </code>
      ),
    },
    // **bold**
    {
      re: /\*\*([^*]+)\*\*/g,
      render: (m, key) => <strong key={key}>{m[1]}</strong>,
    },
    // *italic*
    {
      re: /\*([^*]+)\*/g,
      render: (m, key) => <em key={key}>{m[1]}</em>,
    },
    // <u>underline</u>  (kept literal because HTML has no underline in md)
    {
      re: /<u>([^<]+)<\/u>/g,
      render: (m, key) => <u key={key}>{m[1]}</u>,
    },
  ];

  const nodes = [];
  let remaining = text;
  let keyCounter = 0;

  while (remaining.length > 0) {
    let earliestMatch = null;
    let earliestPattern = null;

    for (const p of patterns) {
      p.re.lastIndex = 0;
      const m = p.re.exec(remaining);
      if (m && (!earliestMatch || m.index < earliestMatch.index)) {
        earliestMatch = m;
        earliestPattern = p;
      }
    }

    if (!earliestMatch) {
      nodes.push(remaining);
      break;
    }

    if (earliestMatch.index > 0) {
      nodes.push(remaining.slice(0, earliestMatch.index));
    }

    nodes.push(earliestPattern.render(earliestMatch, 'rt_' + (keyCounter++)));

    remaining = remaining.slice(earliestMatch.index + earliestMatch[0].length);
  }

  return <>{nodes}</>;
}

// Wrap selected substring with markers
export function wrapSelection(text, start, end, open, close = open) {
  const before = text.slice(0, start);
  const selected = text.slice(start, end);
  const after = text.slice(end);
  return {
    text: before + open + selected + close + after,
    selectStart: start + open.length,
    selectEnd: start + open.length + selected.length,
  };
}

// Insert a link at selection. If no selection, inserts placeholder.
export function wrapLink(text, start, end, url) {
  const before = text.slice(0, start);
  const selected = text.slice(start, end) || 'link text';
  const after = text.slice(end);
  const inserted = `[${selected}](${url})`;
  return {
    text: before + inserted + after,
    selectStart: start + 1,
    selectEnd: start + 1 + selected.length,
  };
}

// Remove link syntax around selection if any
export function unwrapLink(text, start, end) {
  // Find link boundaries around the selection
  const before = text.slice(0, start);
  const after = text.slice(end);

  // Case: selection contains [label](url) somewhere
  const within = text.slice(start, end);
  const m = within.match(/^\[([^\]]+)\]\([^)]+\)$/);
  if (m) {
    return {
      text: before + m[1] + after,
      selectStart: start,
      selectEnd: start + m[1].length,
    };
  }

  // Case: cursor inside a link — expand out
  const linkRe = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let match;
  while ((match = linkRe.exec(text)) !== null) {
    const s = match.index;
    const e = s + match[0].length;
    if (start >= s && end <= e) {
      return {
        text: text.slice(0, s) + match[1] + text.slice(e),
        selectStart: s,
        selectEnd: s + match[1].length,
      };
    }
  }
  return null;
}
