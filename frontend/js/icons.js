const iconPaths = {
  cart: '<path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"></path><circle cx="10" cy="21" r="1"></circle><circle cx="18" cy="21" r="1"></circle>',
  pottery: '<path d="M8 3h8M9 3v3a3 3 0 0 1-2 2.8L6 10v8a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-8l-1-1.2A3 3 0 0 1 15 6V3M7 13h10"></path>',
  textiles: '<path d="M4 5h16M4 9h16M4 13h16M4 17h16M7 3v18M12 3v18M17 3v18"></path>',
  jewelry: '<path d="m12 3 8 7-8 11-8-11 8-7Z"></path><path d="m4 10 16 0M9 10l3 11 3-11M8 6h8"></path>',
  mezcal: '<path d="M7 3h10l-1 5 3 4v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7l3-4-1-5Z"></path><path d="M6 13h12M9 3l1 5h4l1-5"></path>',
  food: '<path d="M12 21c-4-3-7-7-7-11 0-3 2-5 5-5 2 0 3 1 4 3 2-1 4 0 5 2 2 4-2 9-7 11Z"></path><path d="M12 21c0-5 1-9 5-12M13 8c0-2-1-4-3-5"></path>',
  wood: '<path d="M12 3 3 11h3v9h12v-9h3l-9-8Z"></path><path d="M9 20v-6h6v6M12 3v4"></path>',
  art: '<path d="m14 6 4 4M4 20l4-.8L20 7a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"></path>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"></path>',
  user: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
  package: '<path d="m3 7 9-4 9 4-9 4-9-4Z"></path><path d="M3 7v10l9 4 9-4V7M12 11v10"></path>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"></path><path d="m9 12 2 2 4-4"></path>',
  edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16 4 20Z"></path>',
  logout: '<path d="M10 17l5-5-5-5M15 12H3"></path><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"></path>',
  chart: '<path d="M3 3v18h18M8 15l4-4 4 3 5-7"></path>',
  inbox: '<path d="M4 4h16l2 11v5H2v-5L4 4Z"></path><path d="M2 15h6l2 3h4l2-3h6M8 9h8"></path>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z"></path><circle cx="12" cy="13" r="3"></circle>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m16 16 5 5"></path>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"></path>',
  warning: '<path d="M10.3 4.3 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0Z"></path><path d="M12 9v4M12 17h.01"></path>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"></rect><path d="M2 10h20M6 15h3"></path>',
  bank: '<path d="m3 9 9-6 9 6M4 10h16M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18"></path>',
  store: '<path d="M3 10v10h18V10M2 10l2-7h16l2 7M2 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 4 0M9 20v-6h6v6"></path>',
  truck: '<path d="M3 5h11v13H3zM14 9h4l3 4v5h-7"></path><circle cx="7.5" cy="19" r="2"></circle><circle cx="17.5" cy="19" r="2"></circle>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path>',
  check: '<path d="m5 12 4 4L19 6"></path>',
  rotate: '<path d="M20 7v5h-5M4 17v-5h5"></path><path d="M5.5 9a7 7 0 0 1 12-2L20 12M4 12l2.5 5a7 7 0 0 0 12-2"></path>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"></path>',
  bag: '<path d="M5 8h14l1 13H4L5 8Z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path>',
  close: '<path d="m6 6 12 12M18 6 6 18"></path>',
};

window.uiIcon = (name, className = '') => {
  const paths = iconPaths[name] || iconPaths.art;
  return `<svg class="ui-icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:1em;height:1em;vertical-align:-0.125em;flex-shrink:0">${paths}</svg>`;
};

document.querySelectorAll('[data-icon]').forEach((element) => {
  element.innerHTML = window.uiIcon(element.dataset.icon);
});
