const vscode = acquireVsCodeApi();

let allTokens = [];
let tokenValues = {};
let profiles = [];
let activeProfile = '';

// Linear conversion for WCAG 2.x relative luminance
function hexToLinear(c) {
  const s = c / 255;
  return s <= 0.03928
    ? s / 12.92
    : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) cleanHex = cleanHex.split('').map(c => c + c).join('');
  if (cleanHex.length !== 6 && cleanHex.length !== 8) return 0;
  
  const r = hexToLinear(parseInt(cleanHex.slice(0, 2), 16));
  const g = hexToLinear(parseInt(cleanHex.slice(2, 4), 16));
  const b = hexToLinear(parseInt(cleanHex.slice(4, 6), 16));
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function wcagLevel(fg, bg) {
  const ratio = contrastRatio(fg, bg);
  if (ratio >= 7) return { level: 'AAA', class: 'wcag-pass', ratio: ratio.toFixed(1) };
  if (ratio >= 4.5) return { level: 'AA', class: 'wcag-pass', ratio: ratio.toFixed(1) };
  if (ratio >= 3) return { level: 'AA Large', class: 'wcag-warn', ratio: ratio.toFixed(1) };
  return { level: `Fail (${ratio.toFixed(1)}:1)`, class: 'wcag-fail', ratio: ratio.toFixed(1) };
}

function updateWcagBadge(token, newVal) {
  const bgToken = token
    .replace('Foreground','Background')
    .replace('foreground','background');
  const bgVal = tokenValues[bgToken] || tokenValues['editor.background'];
  if (!bgVal) return;
  const row = document.querySelector(`[data-token="${token}"]`);
  const badge = row?.querySelector('.wcag-badge');
  if (!badge) return;
  const res = wcagLevel(newVal, bgVal);
  badge.textContent = res.level;
  badge.className = `wcag-badge ${res.class}`;
}

// Ensure hex is 6 chars for native color picker input
function normalizeHexForPicker(hex) {
  if (!hex) return '#000000';
  const clean = hex.substring(0, 7); // Strip alpha
  if (clean.length === 4) {
    return '#' + clean[1]+clean[1] + clean[2]+clean[2] + clean[3]+clean[3];
  }
  return clean.length === 7 ? clean : '#000000';
}

function renderUI() {
  const app = document.getElementById('app');
  
  let html = `
    <header>
      <div class="toolbar">
        <select id="profile-select" class="profile-dropdown" title="Active Profile"></select>
        <button id="btn-new-profile" title="Create New Profile">+</button>
        <button id="btn-save">Save & Export</button>
        <button id="btn-import">Import</button>
        <button id="btn-reset-all">Reset All</button>
      </div>
      <input type="text" id="search" class="search-bar" placeholder="Search tokens...">
    </header>
    <div class="container" id="sections-container"></div>
  `;
  app.innerHTML = html;

  const select = document.getElementById('profile-select');
  profiles.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p;
    opt.textContent = p;
    if (p === activeProfile) opt.selected = true;
    select.appendChild(opt);
  });

  const container = document.getElementById('sections-container');
  const sections = [...new Set(allTokens.map(t => t.section))];

  sections.forEach(secName => {
    const secTokens = allTokens.filter(t => t.section === secName);
    const secDiv = document.createElement('div');
    secDiv.className = 'section';
    secDiv.dataset.section = secName;

    // Header
    const header = document.createElement('div');
    header.className = 'section-header';
    header.innerHTML = `
      <span>${secName}</span>
      <div>
        <button class="btn-reset-sec" data-section="${secName}">↺ Reset</button>
        <span class="toggle-icon">▼</span>
      </div>
    `;
    header.addEventListener('click', (e) => {
      if (e.target.tagName !== 'BUTTON') {
        secDiv.classList.toggle('collapsed');
        header.querySelector('.toggle-icon').textContent = secDiv.classList.contains('collapsed') ? '▶' : '▼';
      }
    });
    secDiv.appendChild(header);

    // Content
    const content = document.createElement('div');
    content.className = 'section-content';

    secTokens.forEach(token => {
      const row = document.createElement('div');
      row.className = 'token-row';
      row.dataset.token = token.token;

      let badgeHtml = '';
      if (token.section === 'Git Decorations') {
        const charMap = {
          'gitDecoration.addedResourceForeground': 'A',
          'gitDecoration.modifiedResourceForeground': 'M',
          'gitDecoration.deletedResourceForeground': 'D',
          'gitDecoration.untrackedResourceForeground': 'U',
          'gitDecoration.conflictingResourceForeground': '!',
          'gitDecoration.ignoredResourceForeground': 'I',
          'gitDecoration.renamedResourceForeground': 'R'
        };
        const char = charMap[token.token] || '•';
        badgeHtml = `<span class="git-badge" style="color: ${tokenValues[token.token]}; border: 1px solid ${tokenValues[token.token]}">${char}</span>`;
      }

      // Check contrast if foreground/background pair
      let wcagHtml = '';
      if (token.token.toLowerCase().includes('foreground')) {
        const bgToken = token.token.replace('Foreground', 'Background').replace('foreground', 'background');
        const bgValue = tokenValues[bgToken] || tokenValues['editor.background'];
        if (bgValue) {
          const res = wcagLevel(tokenValues[token.token], bgValue);
          wcagHtml = `<span class="wcag-badge ${res.class}" title="Ratio: ${res.ratio}">${res.level}</span>`;
        }
      }

      const val = tokenValues[token.token] || '#000000';
      const pickerVal = normalizeHexForPicker(val);

      row.innerHTML = `
        <div class="token-label-container">
          <span class="token-label">${token.label}</span>
          ${badgeHtml}
          ${wcagHtml}
        </div>
        <div class="picker-container">
          <span class="hex-label">${val}</span>
          <input type="color" class="color-picker" data-token="${token.token}" value="${pickerVal}">
        </div>
      `;
      content.appendChild(row);
    });

    if (secName === 'Explorer & Icons') {
      const iconRow = document.createElement('div');
      iconRow.className = 'icon-preset-container';
      
      const presets = [
        { c: '#E8AB53', icon: '🟠' },
        { c: '#3B8EEA', icon: '🔵' },
        { c: '#23D18B', icon: '🟢' },
        { c: '#D670D6', icon: '🌸' },
        { c: '#666666', icon: '⬛' },
        { c: '#BC3FBC', icon: '🟣' }
      ];

      let presetHtml = presets.map(p => 
        `<div class="icon-preset" style="color:${p.c}" data-hex="${p.c}" title="${p.c}">${p.icon}</div>`
      ).join('');

      iconRow.innerHTML = `
        <span class="token-label">File Icon Palette</span>
        <div style="display:flex;gap:4px;">${presetHtml}</div>
        <span class="disclaimer">requires Material Icon Theme ⓘ</span>
      `;
      content.appendChild(iconRow);

      iconRow.querySelectorAll('.icon-preset').forEach(el => {
        el.addEventListener('click', (e) => {
          vscode.postMessage({ type: 'updateFolderColor', value: e.target.dataset.hex });
        });
      });
    }

    secDiv.appendChild(content);
    container.appendChild(secDiv);
  });

  attachEventListeners();
}

function attachEventListeners() {
  document.getElementById('search').addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    document.querySelectorAll('.token-row').forEach(row => {
      const label = row.querySelector('.token-label').textContent.toLowerCase();
      const token = row.dataset.token.toLowerCase();
      const matches = label.includes(term) || token.includes(term);
      row.style.display = matches ? 'flex' : 'none';
      row.dataset.visible = matches ? '1' : '0';
    });

    document.querySelectorAll('.section').forEach(sec => {
      const visibleRows = sec.querySelectorAll('.token-row[data-visible="1"]');
      sec.style.display = (term.length > 0 && visibleRows.length === 0) ? 'none' : '';
    });
  });

  document.querySelectorAll('.color-picker').forEach(picker => {
    picker.addEventListener('input', (e) => {
      const token = e.target.dataset.token;
      const val = e.target.value.toUpperCase();
      
      // Optimistic UI update
      tokenValues[token] = val;
      e.target.previousElementSibling.textContent = val;

      vscode.postMessage({ type: 'updateColor', token, value: val });
      
      // Minimal re-render for badges
      if (token.includes('gitDecoration')) {
        const badge = e.target.closest('.token-row').querySelector('.git-badge');
        if (badge) {
          badge.style.color = val;
          badge.style.borderColor = val;
        }
      }
      if (token.includes('Foreground') || token.includes('Background')) {
         updateWcagBadge(token, val);
      }
    });
  });

  document.getElementById('profile-select').addEventListener('change', (e) => {
    vscode.postMessage({ type: 'switchProfile', name: e.target.value });
  });

  document.getElementById('btn-new-profile').addEventListener('click', () => {
    vscode.postMessage({ type: 'promptCreateProfile' });
  });

  document.getElementById('btn-save').addEventListener('click', () => {
    vscode.postMessage({ type: 'exportTheme', name: activeProfile });
  });

  let resetAllPending = false;
  const btnResetAll = document.getElementById('btn-reset-all');
  btnResetAll.addEventListener('click', () => {
    if (!resetAllPending) {
      resetAllPending = true;
      btnResetAll.textContent = 'Click again to confirm';
      btnResetAll.classList.add('confirm-pending');
      setTimeout(() => {
        resetAllPending = false;
        btnResetAll.textContent = 'Reset All';
        btnResetAll.classList.remove('confirm-pending');
      }, 3000);
    } else {
      vscode.postMessage({ type: 'resetAll' });
    }
  });

  document.querySelectorAll('.btn-reset-sec').forEach(btn => {
    let resetSecPending = false;
    btn.addEventListener('click', (e) => {
      const sec = e.target.dataset.section;
      if (!resetSecPending) {
        resetSecPending = true;
        btn.textContent = 'Confirm Reset';
        btn.classList.add('confirm-pending');
        setTimeout(() => {
          resetSecPending = false;
          btn.textContent = '↺ Reset';
          btn.classList.remove('confirm-pending');
        }, 3000);
      } else {
        vscode.postMessage({ type: 'resetSection', section: sec });
      }
    });
  });

  // Import requires file input trick
  const importBtn = document.getElementById('btn-import');
  importBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = e => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result);
          vscode.postMessage({ type: 'importTheme', data });
        } catch (e) {
          alert('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}

window.addEventListener('message', event => {
  const message = event.data;
  switch (message.type) {
    case 'init':
      allTokens = message.tokens;
      tokenValues = message.values;
      profiles = message.profiles || [];
      activeProfile = message.activeProfile || '';
      renderUI();
      break;
  }
});

// Request init data
vscode.postMessage({ type: 'ready' });
