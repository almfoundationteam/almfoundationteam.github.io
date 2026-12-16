document.addEventListener('DOMContentLoaded', () => {
  // 1. Dark Mode Switcher
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // 2. Auto Table of Contents Builder
  const articleBody = document.querySelector('.post-content');
  const tocTargets = document.querySelectorAll('[data-toc-target]');
  if (articleBody && tocTargets.length > 0) {
    const headings = articleBody.querySelectorAll('h2, h3');
    if (headings.length === 0) {
      document.querySelectorAll('.toc-card').forEach(el => el.style.display = 'none');
    } else {
      headings.forEach((h, idx) => {
        if (!h.id) h.id = 'section-' + (idx + 1);
        tocTargets.forEach(list => {
          const li = document.createElement('li');
          if (h.tagName === 'H3') li.style.marginLeft = '12px';
          const a = document.createElement('a');
          a.href = '#' + h.id;
          a.textContent = h.textContent;
          li.appendChild(a);
          list.appendChild(li);
        });
      });
    }
  }

  // 3. Homepage Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const postCards = document.querySelectorAll('#postGrid .post-card');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      postCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        card.style.display = (filter === 'all' || cat === filter) ? 'flex' : 'none';
      });
    });
  });

  // 4. Instant Client-Side Search
  const searchToggle = document.getElementById('searchToggle');
  const searchDrawer = document.getElementById('searchDrawer');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  let searchIndex = null;

  if (searchToggle && searchDrawer && searchInput) {
    searchToggle.addEventListener('click', async () => {
      const isHidden = searchDrawer.hasAttribute('hidden');
      if (isHidden) {
        searchDrawer.removeAttribute('hidden');
        searchInput.focus();
        if (!searchIndex) {
          try {
            const res = await fetch('/search.json');
            searchIndex = await res.json();
          } catch (e) {
            searchIndex = [];
          }
        }
      } else {
        searchDrawer.setAttribute('hidden', '');
      }
    });

    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      searchResults.innerHTML = '';
      if (!q || !searchIndex) return;
      const matches = searchIndex.filter(item =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      ).slice(0, 6);

      matches.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `<a href="${item.url}"><strong>${item.title}</strong></a><br><small>${item.category} &bull; ${item.date}</small>`;
        searchResults.appendChild(li);
      });
    });
  }
});
