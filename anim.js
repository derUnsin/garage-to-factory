(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onView(el, fn, threshold) {
    if (reduce || !('IntersectionObserver' in window)) { fn(el); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
      });
    }, { threshold: threshold || 0.35 });
    io.observe(el);
  }

  // Video-Schleife: bei reduzierter Bewegung angehalten mit Steuerelementen
  document.querySelectorAll('.loopvid').forEach(function (v) {
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; }
  });

  // Einfache Einblendungen
  document.querySelectorAll('.rv').forEach(function (el) {
    onView(el, function (t) { t.classList.add('in'); }, 0.2);
  });

  // Ablauf: Leuchtlinie, dann Stationen nacheinander aufleuchten
  document.querySelectorAll('.flow').forEach(function (flow) {
    onView(flow, function (f) {
      f.classList.add('in');
      var items = f.querySelectorAll('li');
      items.forEach(function (li, i) {
        setTimeout(function () { li.classList.add('lit'); }, reduce ? 0 : 450 + i * 520);
      });
    });
  });

  // Kontostand zählt hoch, Posten erscheinen nacheinander
  document.querySelectorAll('.counter').forEach(function (box) {
    var val = box.querySelector('.val');
    var pops = box.querySelectorAll('.pop');
    var loc = box.getAttribute('data-locale') || 'de-DE';
    var fmt = new Intl.NumberFormat(loc, { style: 'currency', currency: 'EUR' });
    var steps = Array.prototype.map.call(pops, function (p) { return parseFloat(p.getAttribute('data-add')); });
    onView(box, function () {
      if (reduce) {
        var sum = steps.reduce(function (a, b) { return a + b; }, 0);
        val.textContent = fmt.format(sum);
        pops.forEach(function (p) { p.classList.add('on'); });
        return;
      }
      var total = 0, i = 0;
      function next() {
        if (i >= steps.length) return;
        var from = total, to = total + steps[i], start = null, dur = 650;
        pops[i].classList.add('on');
        function tick(ts) {
          if (!start) start = ts;
          var k = Math.min(1, (ts - start) / dur);
          var e = 1 - Math.pow(1 - k, 3);
          val.textContent = fmt.format(from + (to - from) * e);
          if (k < 1) requestAnimationFrame(tick);
          else { total = to; val.textContent = fmt.format(total); i++; setTimeout(next, 260); }
        }
        requestAnimationFrame(tick);
      }
      val.textContent = fmt.format(0);
      next();
    }, 0.5);
  });

  // Stufen wachsen
  document.querySelectorAll('.stages').forEach(function (s) {
    onView(s, function (t) { t.classList.add('in'); }, 0.4);
  });

  // Sendro fährt vor und wirft
  document.querySelectorAll('.road').forEach(function (r) {
    onView(r, function (t) { t.classList.add('go'); }, 0.6);
  });
})();
