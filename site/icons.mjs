const shapes = {
  book: '<path d="M12 6.5C9.4 4.6 6.1 4.3 3 4.8v13.7c3.2-.6 6.7-.1 9 1.8 2.3-1.9 5.8-2.4 9-1.8V4.8c-3.1-.5-6.4-.2-9 1.7Z"/><path d="M12 6.5v13.8"/>',
  overview: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5a4.5 4.5 0 1 1-4.2 6.1"/><path d="M12 3.5v4"/>',
  foundation: '<path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/>',
  intent: '<path d="M13.5 3.5H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-11Z"/><path d="M13.5 3.5v5h5M8.5 12h7M8.5 16h5"/>',
  execute: '<path d="M4.6 9.2a7.8 7.8 0 0 1 13-3.5l2 2M19.5 3.5v4.4H15M19.4 14.8a7.8 7.8 0 0 1-13 3.5l-2-2M4.5 20.5v-4.4H9"/>',
  verify: '<path d="M12 2.7c2.8 2.1 5.4 2.9 8 3.1v6.1c0 4.3-3 7.2-8 9.5-5-2.3-8-5.2-8-9.5V5.8c2.6-.2 5.2-1 8-3.1Z"/><path d="m8.4 11.8 2.4 2.5 4.9-5"/>',
  evolve: '<path d="M3 13h4.3l2.6-7.4 4.2 13.2 2.7-7.2h4.3"/>',
  walkthrough: '<path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/><rect x="8" y="2.5" width="12" height="14.5" rx="2"/><path d="M11 7.5h6M11 11.5h4"/>',
  adoption: '<circle cx="12" cy="5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 7.5v2a2 2 0 0 1-2 2H7.5a2 2 0 0 0-2 2v2M12 9.5a2 2 0 0 0 2 2h2.5a2 2 0 0 1 2 2v2"/>',
  "case-study": '<path d="M9 3h6M10 3v5.2L4.8 18.5A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.8-2.5L14 8.2V3"/><path d="M7.5 14.5h9"/>',
  skills: '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M12 12 4 7.5M12 12l8-4.5M12 12v9"/>',
  "starter-kit": '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5Z"/><path d="M14 3.5v5h5M9 13h6M9 16.5h4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.8 4.8"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2v2.2M12 19.8V22M22 12h-2.2M4.2 12H2M19.1 4.9l-1.5 1.5M6.4 17.6l-1.5 1.5M19.1 19.1l-1.5-1.5M6.4 6.4 4.9 4.9"/>',
  moon: '<path d="M20.4 15.1A8.8 8.8 0 0 1 8.9 3.6a8.9 8.9 0 1 0 11.5 11.5Z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  handoff: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  terminal: '<rect x="2.7" y="4" width="18.6" height="16" rx="2.1"/><path d="m6.8 9 2.8 2.5L6.8 14M12 14h4"/>',
  warning: '<path d="M12 3.5 21 19.5H3L12 3.5Z"/><path d="M12 10v4.2M12 17.2h.01"/>',
  expand: '<path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v4.8l3.2 1.8"/>',
  lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7.8a4 4 0 0 1 8 0V11"/>',
  folder: '<path d="M3.5 6.5a2 2 0 0 1 2-2h4.2l2 2.2H18.5a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/>',
  branch: '<circle cx="6.5" cy="6" r="2.3"/><circle cx="17.5" cy="8" r="2.3"/><circle cx="6.5" cy="18" r="2.3"/><path d="M6.5 8.3v7.4M17.5 10.3c0 3.2-2.2 4.7-6 5.2l-5 .2"/>',
  block: '<circle cx="12" cy="12" r="9"/><path d="m8.2 8.2 7.6 7.6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
};

export function icon(name, size = 16) {
  return `<svg aria-hidden="true" class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${shapes[name] || ""}</svg>`;
}

export const brandMark = `<svg aria-hidden="true" width="32" height="32" viewBox="0 0 36 36" fill="none"><rect x="1" y="1" width="34" height="34" rx="8" fill="#1d4ed8"/><path d="M25.5 15.5A8 8 0 0 0 11.2 13" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M22.5 15.5h3.4V12" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M10.5 20.5a8 8 0 0 0 14.3 2.5" stroke="#bfdbfe" stroke-width="2.2" stroke-linecap="round"/><path d="M13.5 20.5h-3.4V24" stroke="#bfdbfe" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="18" r="2.4" fill="#fff"/></svg>`;
