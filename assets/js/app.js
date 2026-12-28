// AI Reference — site-wide client script
// All Liquid-injected config is read from data-* attributes on <body>.

(function() {
  'use strict';

  // Theme is applied synchronously by theme-init.js before this script runs.

  function updateThemeBtns(t) {
    document.querySelectorAll('.theme-btn').forEach(function(b) {
      var active = b.dataset.theme === t;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    var body = document.body;
    var baseurl = (body && body.dataset.baseurl) || '';

    // --- Theme toggle -------------------------------------------------
    var currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    updateThemeBtns(currentTheme);

    document.querySelectorAll('.theme-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var next = btn.dataset.theme;
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (_) { /* theme still applies */ }
        updateThemeBtns(next);
      });
    });

    // --- Mobile sidebar ----------------------------------------------
    var menuBtn = document.getElementById('menuBtn');
    var sidebar = document.getElementById('sidebar');
    var overlay = document.getElementById('sidebarOverlay');

    function toggleSidebar() {
      if (!sidebar || !overlay) return;
      var isOpen = sidebar.classList.toggle('open');
      overlay.classList.toggle('open', isOpen);
      if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', isOpen);
        menuBtn.textContent = isOpen ? '✕' : '☰';
      }
    }

    if (menuBtn) menuBtn.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', toggleSidebar);

    // --- Code block copy button --------------------------------------
    document.querySelectorAll('.post-content pre').forEach(function(pre) {
      var wrapper = document.createElement('div');
      wrapper.className = 'code-wrapper';
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      var btn = document.createElement('button');
      btn.className = 'copy-btn';
      btn.textContent = 'Copy';
      wrapper.appendChild(btn);

      btn.addEventListener('click', function() {
        var codeNode = pre.querySelector('code');
        if (!codeNode || !navigator.clipboard) return;
        navigator.clipboard.writeText(codeNode.innerText).then(function() {
          btn.textContent = 'Copied!';
          setTimeout(function() { btn.textContent = 'Copy'; }, 2000);
        });
      });
    });

    // --- Reading progress bar & back-to-top --------------------------
    var progressBar = document.getElementById('progressBar');
    var btt = document.getElementById('backToTop');

    window.addEventListener('scroll', function() {
      var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      var scrolled = height > 0 ? (winScroll / height) * 100 : 0;
      if (progressBar) progressBar.style.width = scrolled + '%';

      if (btt) {
        if (winScroll > 300) btt.classList.add('show');
        else btt.classList.remove('show');
      }
    }, { passive: true });

    if (btt) {
      btt.addEventListener('click', function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // --- Search modal ------------------------------------------------
    var searchModal = document.getElementById('searchModal');
    var modalInput = document.getElementById('modalSearchInput');
    var modalResults = document.getElementById('modalSearchResults');
    var sidebarSearch = document.getElementById('searchTrigger');
    var mobileSearch = document.getElementById('mobileSearchBtn');
    var activeSearchIdx = -1;
    var searchStatus = document.getElementById('searchStatus');
    var searchClose = document.getElementById('searchClose');
    var searchIndex = null;
    var loadingIndex = false;
    var returnFocus = null;
    var previousOverflow = '';

    function normalized(value) {
      return String(value || '').normalize('NFC').toLowerCase().trim();
    }

    function safeSearchUrl(value) {
      try {
        var url = new URL(value, window.location.href);
        return url.origin === window.location.origin &&
          url.pathname.indexOf(baseurl + '/') === 0 ? url.href : '';
      } catch (_) { return ''; }
    }

    function setSearchStatus(message) {
      if (searchStatus) searchStatus.textContent = message;
    }

    function renderSearch() {
      if (!modalInput || !modalResults) return;
      modalResults.textContent = '';
      activeSearchIdx = -1;
      var query = normalized(modalInput.value);
      if (loadingIndex) { setSearchStatus('검색 목록을 불러오는 중입니다.'); return; }
      if (!searchIndex) { setSearchStatus('검색 목록을 불러오지 못했습니다. 검색을 닫고 다시 시도해 주세요.'); return; }
      if (!query) { setSearchStatus('검색어를 입력하세요.'); return; }

      var words = query.split(/\s+/);
      var matches = searchIndex.map(function(row, index) {
        var title = normalized(row.title);
        var tags = normalized(row.tags);
        var category = normalized(row.category);
        var excerpt = normalized(row.excerpt);
        var fields = [title, tags, category, excerpt].join(' ');
        if (!words.every(function(word) { return fields.indexOf(word) !== -1; })) return null;
        var score = title === query ? 25 : title.indexOf(query) !== -1 ? 12 : 0;
        words.forEach(function(word) {
          if (title.indexOf(word) !== -1) score += 5;
          if (tags.indexOf(word) !== -1) score += 2;
          if (category.indexOf(word) !== -1) score += 1;
        });
        return { row: row, score: score, index: index, url: safeSearchUrl(row.url) };
      }).filter(function(match) { return match && match.url; });
      matches.sort(function(a, b) { return b.score - a.score || a.index - b.index; });

      matches.slice(0, 12).forEach(function(match) {
        var row = match.row;
        var link = document.createElement('a');
        link.href = match.url;
        link.className = 'search-result-item';
        link.addEventListener('click', closeSearch);
        var title = document.createElement('span');
        title.className = 'search-result-title';
        title.textContent = row.title;
        link.appendChild(title);
        var meta = document.createElement('span');
        meta.className = 'search-result-meta';
        meta.textContent = [row.category, row.date].filter(Boolean).join(' · ');
        link.appendChild(meta);
        modalResults.appendChild(link);
      });
      setSearchStatus(matches.length ? '검색 결과 ' + matches.length + '개' +
        (matches.length > 12 ? ' (상위 12개 표시)' : '') : '결과를 찾을 수 없습니다.');
    }

    function loadSearchIndex() {
      if (searchIndex || loadingIndex) return;
      loadingIndex = true;
      renderSearch();
      fetch(baseurl + '/search.json', { credentials: 'same-origin' })
        .then(function(response) {
          if (!response.ok) throw new Error('search index unavailable');
          return response.json();
        })
        .then(function(rows) {
          if (!Array.isArray(rows)) throw new Error('invalid search index');
          searchIndex = rows.filter(function(row) {
            return row && typeof row.title === 'string' && typeof row.url === 'string';
          });
        })
        .catch(function() { searchIndex = null; })
        .then(function() { loadingIndex = false; renderSearch(); });
    }

    function getSearchItems() {
      if (!modalResults) return [];
      return Array.prototype.slice.call(modalResults.querySelectorAll('a.search-result-item'));
    }

    function setActiveSearchItem(idx) {
      var items = getSearchItems();
      items.forEach(function(item, i) {
        item.classList.toggle('active', i === idx);
      });
      activeSearchIdx = idx;
      if (idx >= 0 && items[idx]) {
        items[idx].scrollIntoView({ block: 'nearest' });
      }
    }

    function openSearch() {
      if (!searchModal || searchModal.classList.contains('open')) return;
      returnFocus = document.activeElement;
      if (sidebar && sidebar.classList.contains('open')) {
        toggleSidebar();
        returnFocus = mobileSearch || menuBtn;
      }
      previousOverflow = document.body.style.overflow;
      searchModal.classList.add('open');
      loadSearchIndex();
      renderSearch();
      activeSearchIdx = -1;
      if (modalInput) {
        modalInput.focus();
      }
      document.body.style.overflow = 'hidden';
    }

    function closeSearch() {
      if (!searchModal || !searchModal.classList.contains('open')) return;
      searchModal.classList.remove('open');
      activeSearchIdx = -1;
      document.body.style.overflow = previousOverflow;
      if (returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
      returnFocus = null;
    }

    if (sidebarSearch) sidebarSearch.addEventListener('click', openSearch);
    if (mobileSearch) mobileSearch.addEventListener('click', openSearch);
    if (searchClose) searchClose.addEventListener('click', closeSearch);
    if (modalInput) modalInput.addEventListener('input', renderSearch);

    if (searchModal) {
      searchModal.addEventListener('click', function(e) {
        if (e.target === searchModal) closeSearch();
      });
    }

    // --- Post TOC & ScrollSpy & Header Anchors ---------------------
    var postContent = document.querySelector('.post-content');
    var postToc = document.getElementById('postToc');
    var tocList = document.getElementById('tocList');

    if (postContent) {
      var headers = postContent.querySelectorAll('h2, h3');
      if (headers.length > 1 && postToc && tocList) {
        postToc.style.display = 'block';
        headers.forEach(function(header, index) {
          var id = header.id || ('heading-' + index);
          header.id = id;

          // Add to TOC
          var li = document.createElement('li');
          li.className = 'toc-' + header.tagName.toLowerCase();
          var a = document.createElement('a');
          a.href = '#' + id;
          a.textContent = header.textContent.replace(/^#\s*/, '');
          li.appendChild(a);
          tocList.appendChild(li);

          // Add header anchor
          var anchor = document.createElement('a');
          anchor.className = 'header-anchor';
          anchor.href = '#' + id;
          anchor.setAttribute('aria-label', '링크 복사');
          anchor.textContent = '#';
          anchor.addEventListener('click', function(e) {
            e.preventDefault();
            var targetUrl = window.location.origin + window.location.pathname + '#' + id;
            if (navigator.clipboard) {
              navigator.clipboard.writeText(targetUrl);
            }
            history.pushState(null, '', '#' + id);
            header.scrollIntoView({ behavior: 'smooth' });
          });
          header.appendChild(anchor);
        });

        // ScrollSpy
        var tocLinks = tocList.querySelectorAll('a');
        var observerOptions = {
          root: null,
          rootMargin: '-10% 0px -75% 0px',
          threshold: 0
        };

        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              var id = entry.target.id;
              tocLinks.forEach(function(link) {
                link.classList.toggle('active', link.getAttribute('href') === '#' + id);
              });
            }
          });
        }, observerOptions);

        headers.forEach(function(header) {
          observer.observe(header);
        });
      }
    }

    // --- Glossary search, category filter & hash highlight -----------
    var glossaryList = document.getElementById('glossaryList');
    if (glossaryList) {
      var glossarySearch = document.getElementById('glossarySearch');
      var glossaryFilterBtns = document.querySelectorAll('.glossary-filter-btn');
      var glossaryCards = glossaryList.querySelectorAll('.glossary-card');
      var termCountEl = document.getElementById('termCount');
      var noResultsEl = document.getElementById('noResults');
      var currentCategory = 'all';
      var searchQuery = '';

      function filterGlossary() {
        var visibleCount = 0;
        var query = searchQuery.trim().toLowerCase();

        glossaryCards.forEach(function(card) {
          var category = card.getAttribute('data-category');
          var searchData = card.getAttribute('data-search') || '';
          var matchesCategory = (currentCategory === 'all' || category === currentCategory);
          var matchesSearch = (!query || searchData.indexOf(query) !== -1);
          var visible = matchesCategory && matchesSearch;

          card.hidden = !visible;
          if (visible) visibleCount += 1;
        });

        if (termCountEl) termCountEl.textContent = visibleCount;
        if (noResultsEl) noResultsEl.hidden = visibleCount > 0;
      }

      if (glossarySearch) {
        glossarySearch.addEventListener('input', function(e) {
          searchQuery = e.target.value;
          filterGlossary();
        });
      }

      glossaryFilterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          glossaryFilterBtns.forEach(function(b) {
            b.classList.remove('active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('active');
          btn.setAttribute('aria-pressed', 'true');
          currentCategory = btn.getAttribute('data-category') || 'all';
          filterGlossary();
        });
      });

      function highlightGlossaryHash() {
        if (!window.location.hash) return;
        var targetId = window.location.hash.substring(1);
        try { targetId = decodeURIComponent(targetId); } catch (_) { return; }
        var targetCard = document.getElementById(targetId);
        if (targetCard && targetCard.classList.contains('glossary-card')) {
          searchQuery = '';
          if (glossarySearch) glossarySearch.value = '';
          currentCategory = 'all';
          glossaryFilterBtns.forEach(function(btn) {
            var active = btn.getAttribute('data-category') === 'all';
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
          });
          filterGlossary();
          glossaryCards.forEach(function(card) {
            card.classList.toggle('glossary-card--highlight', card === targetCard);
          });
          setTimeout(function() {
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 150);
        }
      }
      highlightGlossaryHash();
      window.addEventListener('hashchange', highlightGlossaryHash);
    }

    // Keyboard shortcuts: ⌘K / Ctrl+K to open, ↑/↓/Enter in search, Esc to close
    document.addEventListener('keydown', function(e) {
      if (e.isComposing || e.keyCode === 229) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
        return;
      }
      if (searchModal && searchModal.classList.contains('open')) {
        if (e.key === 'Escape') {
          closeSearch();
          return;
        }
        var items = getSearchItems();
        if (e.key === 'Tab') {
          var focusables = [modalInput, searchClose].concat(items).filter(Boolean);
          var first = focusables[0], last = focusables[focusables.length - 1];
          if (first && last && e.shiftKey && document.activeElement === first) {
            e.preventDefault(); last.focus();
          } else if (first && last && !e.shiftKey && document.activeElement === last) {
            e.preventDefault(); first.focus();
          }
          return;
        }
        if (document.activeElement !== modalInput) return;
        if (e.key === 'ArrowDown' && items.length > 0) {
          e.preventDefault();
          var nextIdx = (activeSearchIdx + 1) % items.length;
          setActiveSearchItem(nextIdx);
          return;
        }
        if (e.key === 'ArrowUp' && items.length > 0) {
          e.preventDefault();
          var prevIdx = activeSearchIdx <= 0 ? items.length - 1 : activeSearchIdx - 1;
          setActiveSearchItem(prevIdx);
          return;
        }
        if (e.key === 'Enter' && items.length > 0) {
          e.preventDefault();
          var chosen = activeSearchIdx >= 0 ? items[activeSearchIdx] : items[0];
          if (chosen && chosen.href) {
            closeSearch();
            window.location.href = chosen.href;
          }
          return;
        }
      }
      if (e.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
        toggleSidebar();
      }
    });
  });
})();
