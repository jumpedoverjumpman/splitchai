document.addEventListener('DOMContentLoaded', () => {
  const sampleState = {
    members: ['Aarav', 'Kabir', 'Diya', 'Rohan'],
    expenses: [
      { id: 1, desc: 'Masala Chai & Bun Maska', amount: 320, paidBy: 'Aarav', splitBetween: ['Aarav', 'Kabir', 'Diya', 'Rohan'] },
      { id: 2, desc: 'Late Night Momos & Maggi', amount: 640, paidBy: 'Kabir', splitBetween: ['Aarav', 'Kabir', 'Diya', 'Rohan'] },
      { id: 3, desc: 'Auto & Metro Return Split', amount: 280, paidBy: 'Diya', splitBetween: ['Diya', 'Rohan'] }
    ]
  };

  let state = { members: [], expenses: [] };

  // 1. CHAI-DAEMON ASCII Observer & Sip Animation
  const daemonArt = document.getElementById('daemonArt');
  const daemonSpeech = document.getElementById('daemonSpeech');

  const daemonFrames = {
    hold: [
      '    (  )      ',
      '   (    )     ',
      '  .------.    ',
      ' / [o] [o]\\ _ ',
      '|    __    |_|',
      ' \\  \\__/  / | ',
      '  \'------\'    '
    ].join('\n'),
    blink: [
      '     (  )     ',
      '    (    )    ',
      '  .------.    ',
      ' / [-] [-]\\ _ ',
      '|    __    |_|',
      ' \\  \\__/  / | ',
      '  \'------\'    '
    ].join('\n'),
    sip: [
      '      ~ ~     ',
      '  .------.    ',
      ' / [^] [^]\\   ',
      '|    ()  [|]  ',
      ' \\  \\__/  /   ',
      '  \'------\'    ',
      '   [SIPPING]  '
    ].join('\n')
  };

  let isSipping = false;
  let speechTimer = null;

  function triggerSip() {
    isSipping = true;
    daemonArt.textContent = daemonFrames.sip;
    setTimeout(() => {
      isSipping = false;
      daemonArt.textContent = daemonFrames.hold;
    }, 1400);
  }

  function daemonSpeak(text, sip = false) {
    if (sip) triggerSip();
    else if (!isSipping) daemonArt.textContent = daemonFrames.hold;
    clearInterval(speechTimer);
    daemonSpeech.textContent = '';
    let idx = 0;
    speechTimer = setInterval(() => {
      daemonSpeech.textContent += text.charAt(idx);
      idx++;
      if (idx >= text.length) clearInterval(speechTimer);
    }, 15);
  }

  setInterval(() => {
    if (isSipping) return;
    if (Math.random() < 0.35) {
      triggerSip();
    } else {
      daemonArt.textContent = daemonFrames.blink;
      setTimeout(() => {
        if (!isSipping) daemonArt.textContent = daemonFrames.hold;
      }, 180);
    }
  }, 4500);

  // 2. URL Hash State Codec (#data=)
  function encodeStateToHash() {
    try {
      const json = JSON.stringify(state);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      bytes.forEach(b => (bin += String.fromCharCode(b)));
      return '#data=' + encodeURIComponent(btoa(bin));
    } catch {
      return '';
    }
  }

  function decodeStateFromHash() {
    try {
      if (!location.hash.startsWith('#data=')) return false;
      const b64 = decodeURIComponent(location.hash.slice(6));
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (Array.isArray(parsed.members) && Array.isArray(parsed.expenses)) {
        state = parsed;
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  // 3. Greedy Minimum-Transaction Debt Simplifier
  function calculateLedger() {
    const balances = {};
    state.members.forEach(m => (balances[m] = 0));

    let totalSpend = 0;
    state.expenses.forEach(exp => {
      const validSplit = exp.splitBetween.filter(m => Object.prototype.hasOwnProperty.call(balances, m));
      if (!Object.prototype.hasOwnProperty.call(balances, exp.paidBy) || validSplit.length === 0) return;
      totalSpend += exp.amount;
      balances[exp.paidBy] += exp.amount;
      const share = exp.amount / validSplit.length;
      validSplit.forEach(m => (balances[m] -= share));
    });

    const debtors = [];
    const creditors = [];
    Object.entries(balances).forEach(([name, bal]) => {
      const rounded = Math.round(bal * 100) / 100;
      if (rounded < -0.01) debtors.push({ name, amount: -rounded });
      else if (rounded > 0.01) creditors.push({ name, amount: rounded });
    });

    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    const settlements = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amount, creditors[j].amount);
      if (pay > 0.01) {
        settlements.push({ from: debtors[i].name, to: creditors[j].name, amount: pay });
      }
      debtors[i].amount -= pay;
      creditors[j].amount -= pay;
      if (debtors[i].amount < 0.01) i++;
      if (creditors[j].amount < 0.01) j++;
    }

    return { totalSpend, balances, settlements };
  }
  // 4. Safe DOM Rendering
  function renderAll() {
    const { totalSpend, balances, settlements } = calculateLedger();
    const count = state.members.length;
    const avg = count > 0 ? totalSpend / count : 0;

    document.getElementById('totalSpendVal').textContent = `₹${totalSpend.toFixed(2)}`;
    document.getElementById('avgSpendVal').textContent = `₹${avg.toFixed(2)}`;
    document.getElementById('crewSizeVal').textContent = String(count);

    const balWrap = document.getElementById('balancesList');
    balWrap.replaceChildren();
    state.members.forEach(m => {
      const val = balances[m] || 0;
      const pill = document.createElement('span');
      pill.className = 'bal-pill ' + (val > 0.01 ? 'bal-pos' : val < -0.01 ? 'bal-neg' : '');
      const sign = val > 0.01 ? '+' : val < -0.01 ? '-' : '';
      pill.textContent = `${m}: ${sign}₹${Math.abs(val).toFixed(2)}`;
      balWrap.appendChild(pill);
    });

    const chipsWrap = document.getElementById('membersChips');
    chipsWrap.replaceChildren();
    state.members.forEach(m => {
      const chip = document.createElement('span');
      chip.className = 'member-chip';
      const label = document.createElement('span');
      label.textContent = m;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'chip-del';
      del.textContent = '[x]';
      del.addEventListener('click', () => {
        state.members = state.members.filter(x => x !== m);
        state.expenses = state.expenses
          .filter(e => e.paidBy !== m)
          .map(e => ({ ...e, splitBetween: e.splitBetween.filter(x => x !== m) }))
          .filter(e => e.splitBetween.length > 0);
        renderAll();
        daemonSpeak(`Removed ${m} from the table. Crew size is now ${state.members.length}.`);
      });
      chip.append(label, del);
      chipsWrap.appendChild(chip);
    });

    const paidSelect = document.getElementById('expPaidBySelect');
    const prevPaid = paidSelect.value;
    paidSelect.replaceChildren();
    state.members.forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = `Paid by: ${m}`;
      paidSelect.appendChild(opt);
    });
    if (state.members.includes(prevPaid)) paidSelect.value = prevPaid;

    const splitWrap = document.getElementById('splitCheckboxes');
    splitWrap.replaceChildren();
    state.members.forEach(m => {
      const lbl = document.createElement('label');
      lbl.className = 'split-label';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.value = m;
      cb.checked = true;
      const span = document.createElement('span');
      span.textContent = m;
      lbl.append(cb, span);
      splitWrap.appendChild(lbl);
    });

    const settleWrap = document.getElementById('settlementsList');
    settleWrap.replaceChildren();
    if (settlements.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-note';
      empty.textContent = '[ALL_CLEAR] Zero pending transfers. Everyone is settled up.';
      settleWrap.appendChild(empty);
    } else {
      settlements.forEach(s => {
        const row = document.createElement('div');
        row.className = 'settle-row';
        const route = document.createElement('span');
        route.textContent = `${s.from} -> ${s.to}`;
        const amt = document.createElement('span');
        amt.className = 'settle-amt';
        amt.textContent = `INR ${s.amount.toFixed(2)}`;
        row.append(route, amt);
        settleWrap.appendChild(row);
      });
    }

    const expWrap = document.getElementById('expensesList');
    expWrap.replaceChildren();
    if (state.expenses.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-note';
      empty.textContent = '[LEDGER_EMPTY] Add crew members and log your first chai round.';
      expWrap.appendChild(empty);
    } else {
      state.expenses.slice().reverse().forEach(exp => {
        const row = document.createElement('div');
        row.className = 'expense-row';
        const left = document.createElement('div');
        const title = document.createElement('div');
        title.textContent = `${exp.desc} — ₹${exp.amount.toFixed(2)}`;
        const meta = document.createElement('div');
        meta.className = 'exp-meta';
        meta.textContent = `PAID BY: ${exp.paidBy} | SPLIT: ${exp.splitBetween.join(', ')}`;
        left.append(title, meta);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-mini';
        delBtn.textContent = '[DEL]';
        delBtn.addEventListener('click', () => {
          state.expenses = state.expenses.filter(e => e.id !== exp.id);
          renderAll();
          daemonSpeak(`Removed "${exp.desc}" from the ledger. Recalculated minimum transfers.`);
        });

        row.append(left, delBtn);
        expWrap.appendChild(row);
      });
    }
  }

  // 5. Event Listeners
  document.getElementById('addMemberBtn').addEventListener('click', () => {
    const input = document.getElementById('memberNameInput');
    const name = input.value.trim();
    if (!name) return;
    if (state.members.some(m => m.toLowerCase() === name.toLowerCase())) {
      daemonSpeak(`${name} is already seated at the chai table.`);
      return;
    }
    state.members.push(name);
    input.value = '';
    renderAll();
    daemonSpeak(`Pulled up a chair for ${name}. Crew size is now ${state.members.length}.`, true);
  });

  document.getElementById('selectAllSplitBtn').addEventListener('click', () => {
    const boxes = document.querySelectorAll('#splitCheckboxes input[type="checkbox"]');
    const allChecked = Array.from(boxes).every(b => b.checked);
    boxes.forEach(b => (b.checked = !allChecked));
  });

  document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (state.members.length === 0) {
      daemonSpeak('Add at least one crew member before logging an expense.');
      return;
    }
    const desc = document.getElementById('expDescInput').value.trim();
    const amount = parseFloat(document.getElementById('expAmountInput').value);
    const paidBy = document.getElementById('expPaidBySelect').value;
    const splitBetween = Array.from(document.querySelectorAll('#splitCheckboxes input:checked')).map(c => c.value);

    if (!desc || isNaN(amount) || amount <= 0 || splitBetween.length === 0) {
      daemonSpeak('Check your inputs: enter a valid amount and select at least one person to split.');
      return;
    }

    state.expenses.push({ id: Date.now(), desc, amount, paidBy, splitBetween });
    document.getElementById('expDescInput').value = '';
    document.getElementById('expAmountInput').value = '';
    renderAll();

    const vibe = amount >= 1000 ? 'Proper feast logged!' : 'Quick cutting chai round logged.';
    daemonSpeak(`${vibe} ${paidBy} covered ₹${amount.toFixed(2)} for "${desc}". Sipping chai while balancing the books...`, true);
  });

  document.getElementById('copyUpiBtn').addEventListener('click', async () => {
    const { totalSpend, settlements } = calculateLedger();
    const lines = [
      'SPLITCHAI // UPI SETTLEMENT SUMMARY',
      `Total Group Spend: INR ${totalSpend.toFixed(2)}`,
      '------------------------------------',
      ...(settlements.length ? settlements.map(s => `${s.from} -> ${s.to} : INR ${s.amount.toFixed(2)}`) : ['All settled up!'])
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    daemonSpeak('Copied clean UPI transfer summary to your clipboard. Ready to paste into group chat.', true);
  });

  document.getElementById('shareLinkBtn').addEventListener('click', async () => {
    const hash = encodeStateToHash();
    const shareUrl = location.origin + location.pathname + hash;
    history.replaceState(null, '', hash);
    await navigator.clipboard.writeText(shareUrl);
    daemonSpeak('Encoded entire tab state into #data= URL hash and copied link to clipboard.', true);
  });

  document.getElementById('loadSampleBtn').addEventListener('click', () => {
    state = JSON.parse(JSON.stringify(sampleState));
    renderAll();
    daemonSpeak('Loaded sample late-night chai & momos hangout for Aarav, Kabir, Diya, and Rohan.', true);
  });

  document.getElementById('clearAllBtn').addEventListener('click', () => {
    state = { members: [], expenses: [] };
    history.replaceState(null, '', location.pathname);
    renderAll();
    daemonSpeak('Cleared the table. Fresh ledger ready—add your crew to begin.');
  });
  // 6. Thermal Receipt PNG Exporter (Apple Cobalt & Midnight Theme)
  document.getElementById('exportReceiptBtn').addEventListener('click', () => {
    const { totalSpend, settlements } = calculateLedger();
    const height = 420 + state.expenses.length * 36 + Math.max(1, settlements.length) * 34;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#060B16';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('SPLITCHAI // STUDIO RECEIPT', 54, 78);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '15px monospace';
    ctx.fillText(`TIMESTAMP: ${new Date().toLocaleString()}`, 54, 110);
    ctx.fillText(`CREW (${state.members.length}): ${state.members.join(', ') || 'NONE'}`, 54, 136);
    ctx.fillText('------------------------------------------------------------', 54, 164);

    let y = 196;
    ctx.fillStyle = '#60A5FA';
    ctx.fillText('[ ITEMIZED EXPENSES ]', 54, y);
    y += 30;
    ctx.fillStyle = '#F8FAFC';
    if (state.expenses.length === 0) {
      ctx.fillText('No expenses recorded.', 54, y);
      y += 32;
    } else {
      state.expenses.forEach(exp => {
        ctx.fillText(`${exp.desc.slice(0, 28).padEnd(30, ' ')} INR ${exp.amount.toFixed(2)} (by ${exp.paidBy})`, 54, y);
        y += 34;
      });
    }

    ctx.fillStyle = '#94A3B8';
    ctx.fillText('------------------------------------------------------------', 54, y);
    y += 32;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`TOTAL TAB: INR ${totalSpend.toFixed(2)}`, 54, y);
    y += 40;

    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#34D399';
    ctx.fillText('[ FINAL SETTLEMENT TRANSFERS ]', 54, y);
    y += 30;
    if (settlements.length === 0) {
      ctx.fillText('All settled up.', 54, y);
    } else {
      settlements.forEach(s => {
        ctx.fillText(`${s.from} -> ${s.to} : INR ${s.amount.toFixed(2)}`, 54, y);
        y += 32;
      });
    }

    const a = document.createElement('a');
    a.download = `splitchai_receipt_${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    daemonSpeak('Studio receipt rendered to PNG. Ready to share in your group chat.', true);
  });

  // 7. Glass Card Cursor Spotlight
  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  // 8. 24-FPS Interactive 3D Cobalt & Silver ASCII Chai Kulhad + Kinetic Rings
  const cCanvas = document.getElementById('asciiChaiCanvas');
  if (cCanvas) {
    const cCtx = cCanvas.getContext('2d');
    const dither = ' .:+*#%@';
    const steamChars = ['(', ')', '~', '.'];
    let ang = 0;
    let last = 0;
    let stirBoost = 0;
    let tiltY = 0;
    const embers = [];
    const steams = Array.from({ length: 16 }, (_, idx) => ({
      x: 225 + (Math.random() - 0.5) * 44,
      y: 68 - idx * 4,
      sp: 0.8 + Math.random() * 0.9,
      ch: steamChars[idx % steamChars.length],
      phase: Math.random() * 6
    }));

    cCanvas.addEventListener('mousemove', e => {
      const r = cCanvas.getBoundingClientRect();
      stirBoost = 0.09;
      tiltY = ((e.clientY - r.top) / r.height - 0.5) * 14;
    });
    cCanvas.addEventListener('mouseleave', () => {
      stirBoost = 0;
      tiltY = 0;
    });

    function drawChai(now) {
      requestAnimationFrame(drawChai);
      if (now - last < 1000 / 24) return;
      last = now;
      const w = cCanvas.width;
      const h = cCanvas.height;
      cCtx.clearRect(0, 0, w, h);
      ang += 0.045 + stirBoost;

      const ox = 230;
      const oy = 140;
      cCtx.font = 'bold 10px ui-monospace, Menlo, monospace';
      cCtx.textAlign = 'center';
      cCtx.textBaseline = 'middle';

      for (let k = 0; k < 28; k++) {
        const kt = (k / 28) * Math.PI * 2 - ang * 1.3;
        const kx = Math.cos(kt) * 74;
        const kz = Math.sin(kt);
        const ky = Math.sin(kt) * 24;
        cCtx.fillStyle = kz > 0 ? '#60A5FA' : '#1E3A8A';
        cCtx.globalAlpha = 0.35 + (kz + 1) * 0.32;
        cCtx.fillText(kz > 0 ? '+' : '.', ox + kx, oy + ky);
      }

      const rings = 13;
      const segs = 26;
      for (let r = 0; r <= rings; r++) {
        const t = r / rings;
        const radius = 38 - Math.sin(t * Math.PI * 0.65) * 10;
        const y = -42 + t * 84;
        for (let s = 0; s < segs; s++) {
          const theta = (s / segs) * Math.PI * 2 + ang;
          const x = Math.cos(theta) * radius;
          const z = Math.sin(theta);
          const lum = Math.max(0, Math.min(1, (z + 1) * 0.5));
          const ch = r === 0 ? '=' : dither[Math.min(7, Math.floor(lum * 8))];
          cCtx.fillStyle = r <= 1 ? '#93C5FD' : lum > 0.7 ? '#FFFFFF' : '#3B82F6';
          cCtx.globalAlpha = 0.25 + lum * 0.75;
          cCtx.fillText(ch, ox + x, oy + y + z * (8 + tiltY));
        }
      }

      for (let a = -Math.PI * 0.45; a <= Math.PI * 0.45; a += 0.28) {
        const hx = Math.cos(ang) * (36 + Math.cos(a) * 14);
        const hz = Math.sin(ang);
        const hy = Math.sin(a) * 24;
        cCtx.fillStyle = '#93C5FD';
        cCtx.globalAlpha = 0.35 + (hz + 1) * 0.32;
        cCtx.fillText('#', ox + hx, oy + hy);
      }

      steams.forEach(st => {
        st.y -= st.sp + (stirBoost > 0 ? 0.6 : 0);
        st.phase += 0.14;
        if (st.y < 14) {
          st.y = 88;
          st.x = ox + (Math.random() - 0.5) * 44;
        }
        cCtx.globalAlpha = Math.max(0, Math.min(0.85, (st.y - 14) / 50));
        cCtx.fillStyle = '#E2E8F0';
        cCtx.fillText(st.ch, st.x + Math.sin(st.phase) * 5, st.y);
      });

      if (Math.random() < 0.45) {
        embers.push({
          x: ox - 45,
          y: 65 + Math.random() * 110,
          s: 5,
          sp: 2.2 + Math.random() * 2,
          a: 0.85,
          silver: Math.random() > 0.65
        });
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x -= e.sp;
        e.a -= 0.025;
        if (e.a <= 0 || e.x < 0) {
          embers.splice(i, 1);
          continue;
        }
        cCtx.globalAlpha = e.a;
        cCtx.fillStyle = e.silver ? '#E2E8F0' : '#3B82F6';
        cCtx.fillRect(e.x, e.y, e.s, e.s);
      }
      cCtx.globalAlpha = 1;
    }
    requestAnimationFrame(drawChai);
  }

  // 9. Subtle Studio Starfield / Vapor Particles
  const bg = document.getElementById('studioBgCanvas');
  if (bg) {
    const bCtx = bg.getContext('2d');
    const resize = () => { bg.width = window.innerWidth; bg.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const specks = Array.from({ length: 40 }, () => ({
      x: Math.random() * bg.width,
      y: Math.random() * bg.height,
      vy: 0.2 + Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.2
    }));
    let lastBg = 0;
    function animBg(now) {
      requestAnimationFrame(animBg);
      if (now - lastBg < 1000 / 24) return;
      lastBg = now;
      bCtx.clearRect(0, 0, bg.width, bg.height);
      specks.forEach(s => {
        s.y -= s.vy;
        s.x += s.vx;
        if (s.y < 0) { s.y = bg.height; s.x = Math.random() * bg.width; }
        bCtx.fillStyle = 'rgba(96, 165, 250, 0.28)';
        bCtx.fillRect(s.x, s.y, 2, 2);
      });
    }
    requestAnimationFrame(animBg);
  }

  // 10. Boot Application
  const restored = decodeStateFromHash();
  if (!restored) {
    state = JSON.parse(JSON.stringify(sampleState));
  }
  renderAll();
  daemonSpeak(
    restored
      ? 'Restored shared hangout ledger from URL hash. Kettle is hot and balances are synced.'
      : 'Kettle is hot. Add your crew, log the tab, and I will compute the cleanest UPI transfers...',
    true
  );
});
