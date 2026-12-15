(function () {
  'use strict';

  var menu = document.getElementById('menu');
  var btn = document.getElementById('menuBtn');
  var closeBtn = document.getElementById('menuClose');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setMenu(open) {
    if (!menu || !btn) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
    if (open && closeBtn) window.setTimeout(function () { closeBtn.focus(); }, 60);
    else if (!open) btn.focus();
  }

  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setMenu(false); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
    });
  }

  var head = document.querySelector('.site-head');
  var film = document.getElementById('film');
  var track = document.getElementById('filmTrack');
  var filmNow = document.getElementById('filmNow');
  var ticking = false;

  function updateHead() {
    if (head) head.classList.toggle('scrolled', window.scrollY > 40);
  }

  function updateFilm() {
    if (!film || !track) return;
    if (window.innerWidth < 900 || reduce) {
      track.style.transform = '';
      return;
    }
    var rect = film.getBoundingClientRect();
    var total = film.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.max(0, Math.min(1, -rect.top / total));
    var maxMove = Math.max(0, track.scrollWidth - window.innerWidth);
    track.style.transform = 'translate3d(' + (-p * maxMove).toFixed(2) + 'px,0,0)';
    if (filmNow) filmNow.textContent = ('0' + Math.min(4, Math.floor(p * 4) + 1)).slice(-2);
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateHead();
      updateFilm();
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateHead();
  updateFilm();

  // Hero film: play quietly behind the still; pause off-screen; still image is the fallback.
  var heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    if (reduce) {
      heroVideo.pause();
      heroVideo.removeAttribute('autoplay');
      heroVideo.style.display = 'none';
    } else {
      heroVideo.muted = true;
      heroVideo.defaultMuted = true;
      var showVideo = function () { heroVideo.classList.add('ready'); };
      heroVideo.addEventListener('playing', showVideo);
      heroVideo.addEventListener('canplay', showVideo);
      heroVideo.addEventListener('loadeddata', showVideo);
      if (heroVideo.readyState >= 2 || !heroVideo.paused) showVideo();
      var tryPlay = function () {
        var p = heroVideo.play();
        if (p && p.catch) p.catch(function () {});
      };
      tryPlay();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) tryPlay();
            else heroVideo.pause();
          });
        }, { threshold: 0.05 }).observe(heroVideo);
      }
    }
  }
})();
