// AI Reference — site-wide client script
// All Liquid-injected config is read from data-* attributes on <body>.

(function() {
  'use strict';

  // Theme is applied synchronously by theme-init.js before this script runs.

  function updateThemeBtns(t) {
    document.querySelectorAll('.theme-btn').forEach(function(b) {
      b.classList.toggle('active', b.dataset.theme === t);
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    var body = document.body;
    var baseurl = (body && body.dataset.baseurl) || '';

    // --- Theme toggle -------------------------------------------------
    var currentTheme = localStorage.getItem('theme') || 'light';
    updateThemeBtns(currentTheme);

    document.querySelectorAll('.theme-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var next = btn.dataset.theme;
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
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
      if (!searchModal) return;
      if (sidebar && sidebar.classList.contains('open')) {
        toggleSidebar();
      }
      searchModal.classList.add('open');
      activeSearchIdx = -1;
      if (modalInput) {
        setTimeout(function() { modalInput.focus(); }, 50);
      }
      document.body.style.overflow = 'hidden';
    }

    function closeSearch() {
      if (!searchModal) return;
      searchModal.classList.remove('open');
      activeSearchIdx = -1;
      document.body.style.overflow = '';
    }

    if (sidebarSearch) sidebarSearch.addEventListener('click', openSearch);
    if (mobileSearch) mobileSearch.addEventListener('click', openSearch);

    if (modalInput) {
      modalInput.addEventListener('input', function() {
        activeSearchIdx = -1;
      });
    }

    if (searchModal) {
      searchModal.addEventListener('click', function(e) {
        if (e.target === searchModal) closeSearch();
      });
    }

    // Initialise search index if library is available
    if (typeof SimpleJekyllSearch === 'function' && modalInput && modalResults) {
      SimpleJekyllSearch({
        searchInput: modalInput,
        resultsContainer: modalResults,
        json: baseurl + '/search.json',
        searchResultTemplate:
          '<a href="{url}" class="search-result-item">' +
            '<span class="search-result-title">{title}</span>' +
            '<span class="search-result-meta">{category} · {date}</span>' +
          '</a>',
        noResultsText:
          '<div class="search-result-item">' +
            '<span class="search-result-meta">결과를 찾을 수 없습니다.</span>' +
          '</div>'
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

      if (window.location.hash) {
        var targetId = decodeURIComponent(window.location.hash.substring(1));
        var targetCard = document.getElementById(targetId);
        if (targetCard && targetCard.classList.contains('glossary-card')) {
          setTimeout(function() {
            targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            targetCard.classList.add('glossary-card--highlight');
          }, 150);
        }
      }
    }

    // Keyboard shortcuts: ⌘K / Ctrl+K to open, ↑/↓/Enter in search, Esc to close
    document.addEventListener('keydown', function(e) {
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
