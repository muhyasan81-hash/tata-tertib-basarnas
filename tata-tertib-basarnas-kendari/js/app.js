// ============================================================================
// Tata Tertib BASARNAS Kendari — app.js
// Hash-based router (works from a plain file:// open, no server required).
// Data source: js/data.js -> `BASARNAS_DOCUMENTS` array.
// ============================================================================

(function () {
  'use strict';

  const app = document.getElementById('app');
  const topbarSearch = document.getElementById('topbarSearch');

  const ICONS = {
    search: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    print: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
    back: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></polyline></svg>`,
    home: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    arrow: `<svg class="arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></polyline></svg>`,
    chev: `<svg class="chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></polyline></svg>`,
    up: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></polyline></svg>`,
  };

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    return tmp.textContent || '';
  }

  function highlight(text, term) {
    if (!term) return escapeHtml(text);
    const esc = escapeHtml(text);
    const escTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return esc.replace(new RegExp('(' + escTerm + ')', 'ig'), '<mark>$1</mark>');
    } catch (e) { return esc; }
  }

  // Cache plain-text of each doc's table for full-text search (computed once).
  let searchIndexBuilt = false;
  function buildSearchIndex() {
    if (searchIndexBuilt) return;
    BASARNAS_DOCUMENTS.forEach((d) => { d._plainText = stripHtml(d.table_html).toLowerCase(); });
    searchIndexBuilt = true;
  }

  // ------------------------------------------------------------------------
  // Routing
  // ------------------------------------------------------------------------
  function currentRoute() {
    const hash = location.hash.replace(/^#\/?/, '');
    if (!hash) return { view: 'home' };
    const parts = hash.split('/');
    if (parts[0] === 'doc' && parts[1]) return { view: 'doc', slug: decodeURIComponent(parts[1]) };
    return { view: 'home' };
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', () => {
    buildSearchIndex();
    render();
  });

  // ------------------------------------------------------------------------
  // Render dispatch
  // ------------------------------------------------------------------------
  let homeSearchTerm = '';
  let homeCategory = 'Semua';

  function render() {
    const route = currentRoute();
    window.scrollTo(0, 0);
    if (route.view === 'doc') {
      const doc = BASARNAS_DOCUMENTS.find((d) => d.slug === route.slug);
      if (!doc) { renderNotFound(route.slug); return; }
      renderDoc(doc);
    } else {
      renderHome();
    }
  }

  // ------------------------------------------------------------------------
  // Home view
  // ------------------------------------------------------------------------
  function renderHome() {
    buildSearchIndex();
    document.title = 'Tata Tertib BASARNAS Kendari';
    const total = BASARNAS_DOCUMENTS.length;
    const evakuasiCount = BASARNAS_DOCUMENTS.filter((d) => d.kategori === 'Evakuasi').length;
    const pelatihanCount = BASARNAS_DOCUMENTS.filter((d) => d.kategori === 'Pelatihan').length;

    app.innerHTML = `
      <section class="hero">
        <div class="hero-grid-motif" aria-hidden="true"></div>
        <div class="hero-inner">
          <span class="hero-eyebrow">Kantor Pencarian dan Pertolongan Kendari</span>
          <h1>Tata Tertib BASARNAS Kendari</h1>
          <p class="lede">Kumpulan dokumen identifikasi bahaya, penilaian, dan pengendalian risiko K3 (HIRARC) untuk seluruh prosedur evakuasi dan pelatihan SAR. Cari dan buka dokumen di bawah ini.</p>
          <div class="hero-search">
            ${ICONS.search}
            <input type="text" id="heroSearchInput" placeholder="Cari dokumen, contoh: “ketinggian”, “APD”, “carabiner” …" autocomplete="off" value="${escapeHtml(homeSearchTerm)}">
            <button class="clear-btn ${homeSearchTerm ? 'show' : ''}" id="heroClearBtn" title="Bersihkan pencarian" aria-label="Bersihkan pencarian">&times;</button>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><div class="num">${total}</div><div class="lbl">Total Dokumen</div></div>
            <div class="hero-stat"><div class="num">${evakuasiCount}</div><div class="lbl">Prosedur Evakuasi</div></div>
            <div class="hero-stat"><div class="num">${pelatihanCount}</div><div class="lbl">Pelatihan K3</div></div>
          </div>
        </div>
      </section>

      <div class="shell">
        <div class="home-panel">
          <div class="filter-bar">
            <span class="fb-label">Kategori</span>
            <button class="chip ${homeCategory === 'Semua' ? 'active' : ''}" data-cat="Semua">Semua Dokumen</button>
            <button class="chip ${homeCategory === 'Evakuasi' ? 'active' : ''}" data-cat="Evakuasi">Prosedur Evakuasi</button>
            <button class="chip ${homeCategory === 'Pelatihan' ? 'active' : ''}" data-cat="Pelatihan">Pelatihan K3</button>
            <span class="result-count" id="resultCount"></span>
          </div>
          <div id="docGridWrap"></div>
        </div>
      </div>

      <footer class="site-footer">
        <strong>Tata Tertib BASARNAS Kendari</strong> &middot; Kantor Pencarian dan Pertolongan Kendari<br>
        Dokumen internal identifikasi bahaya, penilaian, dan pengendalian risiko K3.
      </footer>
    `;

    const heroInput = document.getElementById('heroSearchInput');
    const heroClear = document.getElementById('heroClearBtn');
    heroInput.addEventListener('input', (e) => {
      homeSearchTerm = e.target.value;
      heroClear.classList.toggle('show', !!homeSearchTerm);
      renderDocGrid();
    });
    heroClear.addEventListener('click', () => {
      homeSearchTerm = '';
      heroInput.value = '';
      heroClear.classList.remove('show');
      renderDocGrid();
      heroInput.focus();
    });
    document.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        homeCategory = btn.dataset.cat;
        document.querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', b === btn));
        renderDocGrid();
      });
    });

    renderDocGrid();
    // keep hero search focused if user was typing (re-render preserves value already)
  }

  function docMatchesSearch(doc, term) {
    if (!term) return true;
    const t = term.toLowerCase();
    return (
      doc.nama.toLowerCase().includes(t) ||
      (doc.judul_asli || '').toLowerCase().includes(t) ||
      doc.kategori.toLowerCase().includes(t) ||
      doc._plainText.includes(t)
    );
  }

  function renderDocGrid() {
    const wrap = document.getElementById('docGridWrap');
    if (!wrap) return;
    const term = homeSearchTerm.trim();
    let list = BASARNAS_DOCUMENTS.filter((d) => homeCategory === 'Semua' || d.kategori === homeCategory);
    list = list.filter((d) => docMatchesSearch(d, term));

    const countEl = document.getElementById('resultCount');
    if (countEl) countEl.textContent = term ? `${list.length} dari ${BASARNAS_DOCUMENTS.length} dokumen` : `${list.length} dokumen`;

    if (list.length === 0) {
      wrap.innerHTML = `
        <div class="empty-state">
          <h3>Tidak ada dokumen ditemukan</h3>
          <p>Coba kata kunci lain, atau hapus pencarian untuk melihat semua dokumen.</p>
        </div>`;
      return;
    }

    wrap.innerHTML = `<div class="doc-grid">${list.map((d) => docCardHtml(d, term)).join('')}</div>`;
    wrap.querySelectorAll('.doc-card').forEach((card) => {
      card.addEventListener('click', () => { location.hash = '#/doc/' + card.dataset.slug; });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = '#/doc/' + card.dataset.slug; }
      });
    });
  }

  function docCardHtml(d, term) {
    const num = String(d.id).padStart(2, '0');
    const rs = d.risk_summary || { tinggi: 0, sedang: 0, rendah: 0 };
    const catClass = d.kategori === 'Pelatihan' ? 'pelatihan' : 'evakuasi';
    return `
      <div class="doc-card" data-slug="${escapeHtml(d.slug)}" tabindex="0" role="button" aria-label="Buka dokumen ${escapeHtml(d.nama)}">
        <div class="doc-card-top">
          <span class="doc-num">Dok. ${num}</span>
          <span class="doc-kategori ${catClass}">${escapeHtml(d.kategori)}</span>
        </div>
        <h3>${highlight(d.nama, term)}</h3>
        <div class="doc-sub">${highlight(d.judul_asli, term)}</div>
        <div class="risk-mini">
          ${rs.tinggi ? `<span class="risk-pill tinggi"><span class="dot"></span>${rs.tinggi} tinggi</span>` : ''}
          ${rs.sedang ? `<span class="risk-pill sedang"><span class="dot"></span>${rs.sedang} sedang</span>` : ''}
          ${rs.rendah ? `<span class="risk-pill rendah"><span class="dot"></span>${rs.rendah} rendah</span>` : ''}
        </div>
        <div class="doc-card-foot"><span>Lihat dokumen</span>${ICONS.arrow}</div>
      </div>`;
  }

  // ------------------------------------------------------------------------
  // Document detail view
  // ------------------------------------------------------------------------
  function renderNotFound(slug) {
    app.innerHTML = `
      <div class="shell" style="padding-top:60px;">
        <div class="empty-state">
          <h3>Dokumen tidak ditemukan</h3>
          <p>Dokumen dengan alamat “${escapeHtml(slug)}” tidak tersedia.</p>
          <br>
          <button class="btn btn-primary" onclick="location.hash='#/'">${ICONS.home} Kembali ke Beranda</button>
        </div>
      </div>`;
  }

  function renderDoc(doc) {
    document.title = doc.nama + ' — Tata Tertib BASARNAS Kendari';
    const sig = doc.signature || { kolom: [] };

    app.innerHTML = `
      <div class="shell">
        <div class="doc-header">
          <div class="kicker">
            <span class="doc-kategori ${doc.kategori === 'Pelatihan' ? 'pelatihan' : 'evakuasi'}">${escapeHtml(doc.kategori)}</span>
            <span class="doc-num">Dokumen ${String(doc.id).padStart(2, '0')} / ${String(BASARNAS_DOCUMENTS.length).padStart(2, '0')}</span>
          </div>
          <h1>${escapeHtml(doc.nama)}</h1>
          <div class="judul-asli">${escapeHtml(doc.judul_asli)}</div>

          <div class="meta-strip">
            <div><div class="mi-label">No. Dokumen</div><div class="mi-value">${escapeHtml(doc.no_dok) || '&mdash;'}</div></div>
            <div><div class="mi-label">Tanggal Terbit</div><div class="mi-value">${escapeHtml(doc.terbit) || '&mdash;'}</div></div>
            <div><div class="mi-label">No. Revisi</div><div class="mi-value">${escapeHtml(doc.no_rev) || '&mdash;'}</div></div>
            <div><div class="mi-label">Tgl. Revisi</div><div class="mi-value">${escapeHtml(doc.tgl_rev) || '&mdash;'}</div></div>
          </div>

          <div class="doc-toolbar">
            <button class="btn btn-outline" id="backBtn">${ICONS.back} Kembali ke Beranda</button>
            <button class="btn btn-primary" id="printBtn">${ICONS.print} Cetak Dokumen</button>
          </div>
        </div>

        <details class="toc-box" id="tocBox">
          <summary>${ICONS.chev} Daftar Isi &mdash; lompat ke area/aktivitas</summary>
          <div class="toc-list" id="tocList"></div>
        </details>

        <div class="table-scroll" id="tableScroll">
          ${doc.table_html}
        </div>

        ${doc.footer_note ? `<div class="footnote">${escapeHtml(doc.footer_note)}</div>` : ''}

        <div class="sign-block">
          <h3>Persetujuan Dokumen</h3>
          <div class="sign-grid">
            ${sig.kolom.map((k) => `
              <div class="sign-card">
                <div class="peran">${escapeHtml(k.peran)}</div>
                <div class="jabatan">${escapeHtml(k.jabatan)}</div>
                <div class="nama">${escapeHtml(k.nama_raw)}</div>
                <div class="tanggal">${escapeHtml(k.tanggal_raw)}</div>
              </div>`).join('')}
          </div>
        </div>

        <div class="ref-block">
          <h3>Referensi &mdash; Matriks Penilaian Risiko</h3>
          <div class="ref-caption">Lampiran acuan probability &times; severity, sebagaimana tercantum pada dokumen asli.</div>
          <img src="assets/matriks-referensi-risiko.jpg" alt="Matriks referensi penilaian risiko K3 BASARNAS">
        </div>

        <button class="back-to-top" id="backToTop">${ICONS.up} Kembali ke atas</button>
      </div>
    `;

    document.getElementById('backBtn').addEventListener('click', () => { location.hash = '#/'; });
    document.getElementById('printBtn').addEventListener('click', () => { window.print(); });
    document.getElementById('backToTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    buildTocForDoc();
  }

  // Build "jump to group" links by scanning the rendered table for rows whose
  // first cell looks like a group number ("1.", "2." ...). Purely navigational;
  // does not alter any cell content.
  function buildTocForDoc() {
    const scroll = document.getElementById('tableScroll');
    const tocList = document.getElementById('tocList');
    const tocBox = document.getElementById('tocBox');
    if (!scroll || !tocList) return;
    const rows = scroll.querySelectorAll('table.doc-table tbody tr');
    let entries = [];
    rows.forEach((row, idx) => {
      const cells = row.querySelectorAll('td');
      if (!cells.length) return;
      const firstText = cells[0].textContent.trim();
      if (/^\d+\.?$/.test(firstText) && cells[1]) {
        const label = cells[1].textContent.trim();
        if (label) {
          const id = 'grp-' + idx;
          row.id = id;
          entries.push({ id, label: firstText.replace(/\.$/, '') + '. ' + label });
        }
      }
    });
    if (entries.length === 0) { tocBox.style.display = 'none'; return; }
    tocList.innerHTML = entries.map((e) => `<a href="#${e.id}">${escapeHtml(e.label)}</a>`).join('');
    tocList.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        const target = document.getElementById(a.getAttribute('href').slice(1));
        if (target) {
          const rectTop = target.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: rectTop, behavior: 'smooth' });
          target.style.transition = 'background-color .3s';
          target.style.backgroundColor = '#FCEBAE';
          setTimeout(() => { target.style.backgroundColor = ''; }, 1200);
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // Topbar search -> jumps to home and applies the term
  // ------------------------------------------------------------------------
  if (topbarSearch) {
    topbarSearch.addEventListener('input', (e) => {
      homeSearchTerm = e.target.value;
      if (currentRoute().view !== 'home') {
        location.hash = '#/';
        // renderHome will read homeSearchTerm and show it in the hero input
        setTimeout(() => {
          const heroInput = document.getElementById('heroSearchInput');
          if (heroInput) { heroInput.value = homeSearchTerm; heroInput.focus(); }
          const heroClear = document.getElementById('heroClearBtn');
          if (heroClear) heroClear.classList.toggle('show', !!homeSearchTerm);
          renderDocGrid();
        }, 0);
      } else {
        const heroInput = document.getElementById('heroSearchInput');
        if (heroInput) heroInput.value = homeSearchTerm;
        const heroClear = document.getElementById('heroClearBtn');
        if (heroClear) heroClear.classList.toggle('show', !!homeSearchTerm);
        renderDocGrid();
      }
    });
  }

  document.getElementById('brandBtn').addEventListener('click', () => { location.hash = '#/'; });
})();
