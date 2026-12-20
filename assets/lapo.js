(function () {
  "use strict";

  var REG = "https://www.lofthela.com/user/register.php?ref=Workfromhome";

  function practiceLanguage(row) {
    if (!row) return "English";
    var i;
    for (i = 2; i < row.length; i += 1) {
      if (row[i] && row[i] !== "English") return row[i];
    }
    return row[2] || "English";
  }

  function isChatLaunch(link) {
    var text = (link.textContent || "").replace(/\s+/g, " ").trim();
    if (text === "Start Chat" && link.closest(".hero") && !link.closest(".lgc-card")) return false;
    if (text === "Start Chat" || text === "Start Chat →" || text === "Choose country" || text === "Register to chat") return true;
    if (text !== "Start" && text !== "Register") return false;
    if (link.closest(".lgc-card, .hero")) return true;
    var card = link.closest("article");
    var title = card && card.querySelector("h3");
    return !!(title && /chat/i.test(title.textContent));
  }

  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a") : null;
    if (!link || !isChatLaunch(link)) return;
    event.preventDefault();
    window.location.href = "/chat/country/";
  }, true);

  function keepChatOnSite() {
    var links = document.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      if (!isChatLaunch(links[i])) continue;
      links[i].setAttribute("href", "/chat/country/");
      links[i].removeAttribute("target");
    }
  }
  var KEYS = {
    profile: "lapohub.profile",
    articles: "lapohub.articles",
    courses: "lapohub.courses",
    trivia: "lapohub.trivia",
    age: "lapohub.age",
    entries: "lapohub.entries"
  };

  function markLively() {
    keepChatOnSite();
    var links = document.querySelectorAll("a");
    for (var i = 0; i < links.length; i++) {
      var text = links[i].textContent.replace(/\s+/g, " ").trim();
      if (text === "Contact Us") links[i].classList.add("contact-btn");
      else if (text === "Join WhatsApp Channel") links[i].classList.add("wa-live");
    }
    var labels = document.querySelectorAll(".pill-live, .card .meta");
    for (var j = 0; j < labels.length; j++) {
      if (labels[j].textContent.replace(/\s+/g, " ").trim() === "Active") labels[j].classList.add("is-active-pop");
    }
  }

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function profile() {
    return read(KEYS.profile, { displayName: "", region: guessRegion() });
  }

  function guessRegion() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (tz === "Africa/Kampala") return "UG";
    } catch (e) {}
    return "OTHER";
  }

  function bonusCopy(region) {
    if (region === "UG") {
      return {
        place: "Uganda",
        amount: "UGX 15,000",
        status: "Promotion. Added to your active account wallet and credited immediately after activation."
      };
    }
    return {
      place: "Other regions",
      amount: "USD 3",
      status: "Promotion. Added to your active account wallet and credited immediately after activation."
    };
  }

  function initHeroType() {
    var root = document.querySelector("[data-hero-type]");
    if (!root || !document.documentElement.classList.contains("type-ready")) return;
    var live = root.querySelector(".hero-type-live");
    if (!live) return;
    var plain = "Chat with people ";
    var italic = "in other countries.";
    var sequence = [];
    var index;
    for (index = 0; index < plain.length; index += 1) sequence.push({ t: plain.charAt(index), em: false });
    for (index = 0; index < italic.length; index += 1) sequence.push({ t: italic.charAt(index), em: true });
    var cursor = 0;
    var em = null;
    function tick() {
      if (cursor >= sequence.length) {
        root.classList.add("is-done");
        return;
      }
      var item = sequence[cursor];
      cursor += 1;
      if (item.em) {
        if (!em) {
          em = document.createElement("em");
          live.appendChild(em);
        }
        em.appendChild(document.createTextNode(item.t));
      } else {
        live.appendChild(document.createTextNode(item.t));
      }
      var wait = item.t === " " ? 18 : 12;
      if (cursor === plain.length) wait += 70;
      window.setTimeout(tick, wait);
    }
    window.setTimeout(tick, 140);
  }

  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    toggle.addEventListener("click", function () {
      setOpen(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });
  }

  function initCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var el = document.querySelector(btn.getAttribute("data-copy"));
        var value = (el ? (el.value || el.textContent || "") : REG).trim();
        var done = function () {
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy link"; }, 1600);
        };
        var fallback = function () {
          var input = document.createElement("textarea");
          input.value = value;
          document.body.appendChild(input);
          input.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
          input.remove();
          if (ok) done();
          else btn.textContent = "Select the link";
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(done).catch(fallback);
        } else fallback();
      });
    });
  }

  function addEntry(detail) {
    var entries = read(KEYS.entries, []);
    entries.unshift({ detail: detail, at: new Date().toISOString() });
    write(KEYS.entries, entries.slice(0, 12));
  }

  function initPreviewForms() {
    document.querySelectorAll("[data-preview-form]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var data = new FormData(form);
        var activity = data.get("activity") || "Activity";
        var notes = (data.get("notes") || "").toString().trim();
        addEntry(activity + (notes ? ": " + notes.slice(0, 80) : ""));
        var slot = form.querySelector("[data-form-result]");
        if (slot) slot.textContent = "Saved. This activity is now in your dashboard history.";
        form.reset();
      });
    });
  }

  function initSaveItems() {
    document.querySelectorAll("[data-save-item]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-save-item");
        addEntry("Saved " + name);
        var slot = btn.parentElement && btn.parentElement.parentElement
          ? btn.parentElement.parentElement.querySelector("[data-save-result]")
          : null;
        if (slot) slot.textContent = name + " is on your list.";
      });
    });
  }

  function initProfileForm() {
    var form = document.querySelector("[data-profile-form]");
    if (!form) return;
    var current = profile();
    if (form.displayName) form.displayName.value = current.displayName || "";
    if (form.region) form.region.value = current.region || "OTHER";
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      write(KEYS.profile, {
        displayName: (form.displayName.value || "").trim().slice(0, 40),
        region: form.region.value === "UG" ? "UG" : "OTHER"
      });
      var slot = form.querySelector("[data-form-result]");
      if (slot) slot.textContent = "Saved. This promotion is added to your active account wallet and credited for active users immediately after activation.";
      paintBonus();
      paintDashboard();
    });
  }

  function paintBonus() {
    var data = bonusCopy(profile().region);
    document.querySelectorAll("[data-bonus-amount]").forEach(function (el) { el.textContent = data.amount; });
    document.querySelectorAll("[data-bonus-place]").forEach(function (el) { el.textContent = data.place; });
    document.querySelectorAll("[data-bonus-status]").forEach(function (el) { el.textContent = data.status; });
  }

  function initReading() {
    var article = document.querySelector("[data-article]");
    var bar = document.querySelector("[data-read-bar]");
    if (!article) return;
    var slug = article.getAttribute("data-article");
    function paint() {
      var rect = article.getBoundingClientRect();
      var viewed = Math.min(rect.height, Math.max(0, window.innerHeight - rect.top));
      var seen = rect.height ? Math.min(100, Math.max(0, Math.round((viewed / rect.height) * 100))) : 0;
      if (bar) bar.style.width = seen + "%";
      var all = read(KEYS.articles, {});
      all[slug] = Math.max(all[slug] || 0, seen);
      write(KEYS.articles, all);
      var label = document.querySelector("[data-read-label]");
      if (label) label.textContent = seen + "% of this article is in view";
    }
    paint();
    window.addEventListener("scroll", paint, { passive: true });
  }

  function initCourses() {
    document.querySelectorAll("[data-course]").forEach(function (box) {
      var id = box.getAttribute("data-course");
      var saved = read(KEYS.courses, {});
      var done = saved[id] || [];
      box.querySelectorAll("[data-lesson]").forEach(function (input) {
        var lesson = input.getAttribute("data-lesson");
        input.checked = done.indexOf(lesson) !== -1;
        input.addEventListener("change", function () {
          var current = read(KEYS.courses, {});
          var list = current[id] || [];
          if (input.checked && list.indexOf(lesson) === -1) list.push(lesson);
          if (!input.checked) list = list.filter(function (item) { return item !== lesson; });
          current[id] = list;
          write(KEYS.courses, current);
          paintCourse(box, id);
        });
      });
      paintCourse(box, id);
    });
  }

  function paintCourse(box, id) {
    var inputs = box.querySelectorAll("[data-lesson]");
    var done = (read(KEYS.courses, {})[id] || []).length;
    var label = box.querySelector("[data-course-label]");
    if (label) label.textContent = done + " of " + inputs.length + " lessons marked complete on this device";
    var bar = box.querySelector("[data-course-bar]");
    if (bar) bar.style.width = (inputs.length ? Math.round((done / inputs.length) * 100) : 0) + "%";
  }

  function initQuiz() {
    var root = document.querySelector("[data-quiz]");
    if (!root) return;
    if (root.hasAttribute("data-quiz-step")) {
      initStepQuiz(root);
      return;
    }
    var button = root.querySelector("[data-grade]");
    var result = root.querySelector("[data-quiz-result]");
    if (!button) return;
    button.addEventListener("click", function () {
      var questions = root.querySelectorAll("[data-correct]");
      var score = 0;
      questions.forEach(function (q) {
        var expected = q.getAttribute("data-correct");
        var chosen = q.querySelector("input:checked");
        q.querySelectorAll(".choice").forEach(function (choice) { choice.classList.remove("is-correct", "is-wrong"); });
        q.querySelectorAll(".choice").forEach(function (choice) {
          var input = choice.querySelector("input");
          if (!input) return;
          if (input.value === expected) choice.classList.add("is-correct");
          else if (chosen && input === chosen) choice.classList.add("is-wrong");
        });
        if (chosen && chosen.value === expected) score += 1;
      });
      var category = root.getAttribute("data-quiz") || "practice";
      var history = read(KEYS.trivia, []);
      history.unshift({ category: category, score: score, total: questions.length, at: new Date().toISOString() });
      write(KEYS.trivia, history.slice(0, 12));
      if (result) {
        result.textContent = "Score: " + score + " / " + questions.length + ". Saved to your dashboard.";
      }
    });
  }

  function initStepQuiz(root) {
    var questions = Array.prototype.slice.call(root.querySelectorAll("[data-correct]"));
    var next = root.querySelector("[data-next]");
    var result = root.querySelector("[data-quiz-result]");
    var progress = root.querySelector("[data-quiz-progress]");
    var explain = root.querySelector("[data-quiz-explain]");
    var index = 0;
    var score = 0;
    var locked = false;
    if (!questions.length) return;

    function show() {
      questions.forEach(function (q, i) { q.hidden = i !== index; });
      root.querySelectorAll("[data-quiz-heading]").forEach(function (heading) {
        heading.hidden = heading.getAttribute("data-quiz-heading") !== questions[index].getAttribute("data-group");
      });
      if (progress) progress.textContent = "Question " + (index + 1) + " of " + questions.length;
      if (explain) explain.textContent = "";
      if (next) next.hidden = true;
      locked = false;
    }

    questions.forEach(function (q) {
      q.addEventListener("change", function () {
        if (locked || q.hidden) return;
        var expected = q.getAttribute("data-correct");
        var chosen = q.querySelector("input:checked");
        if (!chosen) return;
        locked = true;
        q.querySelectorAll(".choice").forEach(function (choice) {
          var input = choice.querySelector("input");
          if (!input) return;
          choice.classList.remove("is-correct", "is-wrong");
          if (input.value === expected) choice.classList.add("is-correct");
          else if (input === chosen) choice.classList.add("is-wrong");
          input.disabled = true;
        });
        var correctInput = q.querySelector('input[value="' + expected + '"]');
        var correctText = correctInput ? correctInput.parentElement.textContent.replace(/\s+/g, " ").trim() : "";
        var right = chosen.value === expected;
        if (right) score += 1;
        if (explain) explain.textContent = (right ? "Correct. " : "Incorrect. ") + "The answer is " + correctText + ".";
        if (next) {
          next.hidden = false;
          next.textContent = index === questions.length - 1 ? "See score" : "Next Question";
        }
      });
    });

    if (next) {
      next.addEventListener("click", function () {
        if (!locked) return;
        if (index < questions.length - 1) {
          index += 1;
          show();
          return;
        }
        next.hidden = true;
        var history = read(KEYS.trivia, []);
        history.unshift({ category: root.getAttribute("data-quiz") || "practice", score: score, total: questions.length, at: new Date().toISOString() });
        write(KEYS.trivia, history.slice(0, 12));
        if (result) result.textContent = "Final score: " + score + " / " + questions.length + ".";
        if (explain) explain.textContent = "";
        if (progress) progress.textContent = "Quiz complete";
      });
    }
    show();
  }

  function wheelAngle(el) {
    var transform = window.getComputedStyle(el).transform;
    if (!transform || transform === "none") return 0;
    var values = transform.match(/-?\d+\.?\d*(?:e-?\d+)?/gi);
    if (!values || values.length < 4) return 0;
    var angle = Math.atan2(parseFloat(values[1]), parseFloat(values[0])) * (180 / Math.PI);
    return angle < 0 ? angle + 360 : angle;
  }

  function initSpin() {
    var wheel = document.querySelector("[data-wheel]");
    var stage = document.querySelector(".wheel-stage");
    var button = document.querySelector("[data-spin]");
    var result = document.querySelector("[data-spin-result]");
    if (!wheel || !button) return;
    var busy = false;
    var motion = 0;
    var segments = ["Conversation", "Languages", "Practice quiz", "Trivia", "Music", "Lessons"];
    var reduceQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (!reduceQuery || !reduceQuery.matches) wheel.classList.add("is-idling");

    function spin(fromUser) {
      if (busy) return;
      var today = new Date().toISOString().slice(0, 10);
      var spins = read("lapohub.spins", { date: today, count: 0 });
      if (spins.date !== today) spins = { date: today, count: 0 };
      if (spins.count >= 5) {
        if (fromUser && result) result.textContent = "You have used today's five spins. Come back tomorrow.";
        return;
      }
      busy = true;
      var ticket = ++motion;
      var reduce = reduceQuery && reduceQuery.matches;
      var start = wheelAngle(wheel);
      var rotation = start + (reduce ? 60 : 1800 + Math.floor(Math.random() * 360));
      wheel.classList.remove("is-idling");
      wheel.style.transition = "none";
      wheel.style.transform = "rotate(" + start + "deg)";
      if (stage) stage.classList.add("is-spinning");
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          wheel.style.transition = "";
          wheel.style.transform = "rotate(" + rotation + "deg)";
        });
      });
      if (result) result.textContent = "Spinning…";
      window.setTimeout(function () {
        busy = false;
        var landed = ((rotation % 360) + 360) % 360;
        var index = Math.floor((((360 - landed) % 360) / 60)) % segments.length;
        var reward = segments[index];
        spins.count += 1;
        write("lapohub.spins", spins);
        addEntry("Spin reward: " + reward);
        if (result) result.textContent = "You landed on " + reward + ". It is saved in your dashboard. " + spins.count + " of 5 spins used today.";
        if (stage) stage.classList.remove("is-spinning");
        if (!reduce) {
          window.setTimeout(function () {
            if (ticket !== motion) return;
            wheel.style.transition = "none";
            wheel.style.setProperty("--wheel-base", landed + "deg");
            wheel.classList.add("is-idling");
            wheel.style.transform = "";
          }, 1200);
        }
      }, reduce ? 250 : 4700);
    }

    button.addEventListener("click", function () { spin(true); });

    if (reduceQuery && reduceQuery.matches) return;
    var seen = false;
    function begin() {
      if (seen) return;
      seen = true;
      spin(false);
    }
    if (stage && "IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          begin();
        });
      }, { threshold: 0.55 });
      observer.observe(stage);
    } else {
      begin();
    }
  }

  function initSpinCards() {
    var photos = document.querySelectorAll(".card-photo-spin");
    if (!photos.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("is-turning", entry.isIntersecting);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(photos, function (photo) { observer.observe(photo); });
  }

  function initMusic() {
    var list = document.querySelector("[data-track-list]");
    var status = document.querySelector("[data-player-status]");
    var bar = document.querySelector("[data-player-bar]");
    var toggle = document.querySelector("[data-player-toggle]");
    if (!list) return;
    var tracks = [
      { title: "Paper Lantern", category: "Calm", src: "/assets/music/paper-lantern.wav" },
      { title: "Study Window", category: "Focus", src: "/assets/music/study-window.wav" }
    ];
    var colors = ["#1c2433,#e3b15a", "#246247,#f4efe6"];
    var audio = new Audio();
    audio.preload = "metadata";
    var current = 0;

    function paintButton() {
      if (toggle) toggle.textContent = audio.paused ? "Play" : "Pause";
    }

    function load(index, autoplay) {
      current = index;
      list.querySelectorAll(".track").forEach(function (el, i) {
        el.classList.toggle("is-active", i === index);
      });
      var track = tracks[index];
      if (audio.getAttribute("src") !== track.src) {
        audio.src = track.src;
        if (bar) bar.style.width = "0%";
      }
      if (status) status.textContent = (autoplay ? "Playing " : "") + track.title + " · " + track.category;
      if (autoplay) {
        var pending = audio.play();
        if (pending && pending.catch) {
          pending.catch(function () {
            if (status) status.textContent = "Press Play to hear " + track.title + ".";
          });
        }
      }
      paintButton();
    }

    tracks.forEach(function (track, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track" + (index === 0 ? " is-active" : "");
      btn.innerHTML = '<span class="art" style="background:linear-gradient(135deg,' + colors[index] + ')"></span><span><strong>' + track.title + '</strong><br><span class="muted">' + track.category + "</span></span><span>Play</span>";
      btn.addEventListener("click", function () { load(index, true); });
      list.appendChild(btn);
    });

    audio.addEventListener("timeupdate", function () {
      if (!bar || !audio.duration || !isFinite(audio.duration)) return;
      bar.style.width = Math.min(100, (audio.currentTime / audio.duration) * 100) + "%";
    });
    audio.addEventListener("play", paintButton);
    audio.addEventListener("pause", paintButton);
    audio.addEventListener("ended", function () {
      if (bar) bar.style.width = "0%";
      paintButton();
      if (status) status.textContent = "Finished " + tracks[current].title + ".";
    });
    audio.addEventListener("error", function () {
      if (status) status.textContent = "This song could not be played.";
    });
    if (toggle) {
      toggle.addEventListener("click", function () {
        if (!audio.getAttribute("src")) load(0, true);
        else if (audio.paused) load(current, true);
        else {
          audio.pause();
          if (status) status.textContent = "Paused. " + tracks[current].title + ".";
        }
      });
    }
    audio.src = tracks[0].src;
    if (status) status.textContent = "Paper Lantern and Study Window are ready. Press Play.";
  }

  function initCatalog() {
    var search = document.querySelector("[data-filter-search]");
    var select = document.querySelector("[data-filter-category]");
    var cards = document.querySelectorAll("[data-filter-item]");
    if (!search && !select) return;
    function apply() {
      var q = search ? search.value.trim().toLowerCase() : "";
      var cat = select ? select.value : "all";
      cards.forEach(function (card) {
        var name = (card.getAttribute("data-name") || "").toLowerCase();
        var category = card.getAttribute("data-category") || "";
        var visible = (!q || name.indexOf(q) !== -1) && (cat === "all" || category === cat);
        card.hidden = !visible;
      });
    }
    if (search) search.addEventListener("input", apply);
    if (select) select.addEventListener("change", apply);
  }

  function initAge() {
    var gate = document.querySelector("[data-age-gate]");
    if (!gate) return;
    var panel = gate.querySelector("[data-age-panel]");
    var content = gate.querySelector("[data-age-content]");
    function open() {
      if (panel) panel.hidden = true;
      if (content) content.hidden = false;
    }
    if (sessionStorage.getItem(KEYS.age) === "yes") open();
    gate.querySelectorAll("[data-age]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.getAttribute("data-age") === "yes") {
          sessionStorage.setItem(KEYS.age, "yes");
          open();
        } else if (panel) {
          panel.innerHTML = "<h2>This section is limited to adults</h2><p class='lede'>This section stays hidden because you did not confirm that you are 18 or older.</p>";
        }
      });
    });
  }

  function paintDashboard() {
    if (!document.querySelector("[data-dashboard]")) return;
    var person = profile();
    var name = document.querySelector("[data-display-name]");
    if (name) name.textContent = person.displayName || "Not set on this device";
    var history = document.querySelector("[data-task-history]");
    if (history) {
      var trivia = read(KEYS.trivia, []);
      var entries = read(KEYS.entries, []);
      history.innerHTML = "";
      if (!trivia.length && !entries.length) {
        history.innerHTML = "<li>No activity results yet. Spin, take a quiz, or save an item.</li>";
      }
      entries.forEach(function (item) {
        var li = document.createElement("li");
        li.textContent = item.detail + " · " + item.at.slice(0, 10);
        history.appendChild(li);
      });
      trivia.forEach(function (item) {
        var li = document.createElement("li");
        li.textContent = "Quiz " + item.category + ": " + item.score + "/" + item.total + " · " + item.at.slice(0, 10);
        history.appendChild(li);
      });
    }
    var learn = document.querySelector("[data-learning-summary]");
    if (learn) {
      var articles = read(KEYS.articles, {});
      var courses = read(KEYS.courses, {});
      var articleBits = Object.keys(articles).map(function (key) { return key + " " + articles[key] + "%"; });
      var courseBits = Object.keys(courses).map(function (key) { return key + " (" + courses[key].length + " lessons checked)"; });
      var parts = articleBits.concat(courseBits);
      learn.textContent = parts.length ? parts.join(" · ") : "No saved progress is stored in this browser yet.";
    }
    var notes = document.querySelector("[data-notifications]");
    if (notes) {
      notes.innerHTML = "";
      [
        bonusCopy(person.region).status,
        person.displayName ? "Display name is saved only in this browser." : "You can save a display name on this device. It is not an account."
      ].forEach(function (text) {
        var li = document.createElement("li");
        li.textContent = text;
        notes.appendChild(li);
      });
    }
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").catch(function () {});
  }

  markLively();
  initNav();
  initHeroType();
  initActivityFeed();
  initCopy();
  initPreviewForms();
  initSaveItems();
  initProfileForm();
  paintBonus();
  initReading();
  initCourses();
  initQuiz();
  initSpin();
  initSpinCards();
  initMusic();
  initCatalog();
  initAge();
  paintDashboard();
  initLiveChat();
  initChatGate();

  function initActivityFeed() {
    var box = null;
    var events = [];
    var cursor = 0;
    var timer = 0;
    var reduced = false;
    try { reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { reduced = false; }

    function clearBox() {
      if (box && box.parentNode) box.parentNode.removeChild(box);
      box = null;
    }

    function showNext() {
      if (!events.length) {
        clearBox();
        return;
      }
      var item = events[cursor % events.length];
      cursor += 1;
      clearBox();
      box = document.createElement("aside");
      box.className = "activity-toast is-in";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      var mark = document.createElement("i");
      mark.setAttribute("aria-hidden", "true");
      var text = document.createElement("p");
      text.textContent = item.text;
      box.appendChild(mark);
      box.appendChild(text);
      document.body.appendChild(box);
      var visibleFor = 5000;
      var gap = events.length > 1 ? 4000 + Math.floor(Math.random() * 5000) : 20000 + Math.floor(Math.random() * 20000);
      timer = window.setTimeout(function () {
        if (!box) return;
        if (reduced) {
          clearBox();
          timer = window.setTimeout(showNext, gap);
          return;
        }
        box.classList.remove("is-in");
        box.classList.add("is-out");
        timer = window.setTimeout(function () {
          clearBox();
          timer = window.setTimeout(showNext, gap);
        }, 350);
      }, visibleFor);
    }

    fetch("/api/activity", { cache: "no-store", credentials: "same-origin" }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (data) {
      var list = data && Array.isArray(data.events) ? data.events : [];
      var seen = {};
      events = [];
      for (var i = 0; i < list.length; i++) {
        var item = list[i] || {};
        var id = String(item.id || "");
        var text = String(item.text || "");
        if (!/^[A-Za-z0-9_-]{8,80}$/.test(id) || seen[id] || !text || text.length > 140) continue;
        seen[id] = true;
        events.push({ id: id, text: text });
      }
      if (events.length > 1) {
        for (var j = events.length - 1; j > 0; j--) {
          var swap = Math.floor(Math.random() * (j + 1));
          var hold = events[j];
          events[j] = events[swap];
          events[swap] = hold;
        }
      }
      if (events.length) showNext();
    }).catch(function () {});
    window.addEventListener("pagehide", function () { window.clearTimeout(timer); });
  }

  function initLiveChat() {
    var root = document.querySelector("[data-live-chat]");
    if (!root) return;
    var countEl = root.querySelector("[data-live-count]");
    var membersEl = root.querySelector("[data-live-members]");
    var feed = root.querySelector("[data-live-feed]");
    var tickerTrack = root.querySelector("[data-live-ticker-track]");
    if (!countEl || !membersEl || !feed) return;

    var counts = [208, 214, 221, 230, 226, 219, 212, 217, 224, 233, 218, 206];
    var countIndex = 0;
    var peopleStart = 0;
    var messageStart = 0;
    var people = [
      { name: "Nia", country: "KE", mins: 0 },
      { name: "Juma", country: "KE", mins: 2 },
      { name: "Leila", country: "TZ", mins: 0 },
      { name: "Kojo", country: "GH", mins: 4 },
      { name: "Yara", country: "TZ", mins: 0 },
      { name: "Theo", country: "NL", mins: 6 },
      { name: "Carmen", country: "US", mins: 0 },
      { name: "Musa", country: "UG", mins: 3 },
      { name: "Amara", country: "UG", mins: 0 },
      { name: "Jordan", country: "US", mins: 8 },
      { name: "Elise", country: "FR", mins: 1 },
      { name: "Callum", country: "GB", mins: 0 },
      { name: "Achieng", country: "KE", mins: 5, photo: "yara" },
      { name: "Baraka", country: "RW", mins: 0, photo: "kojo" },
      { name: "Nora", country: "NO", mins: 4, photo: "elise" },
      { name: "Ade", country: "NG", mins: 0, photo: "juma" },
      { name: "Pendo", country: "TZ", mins: 6, photo: "nia" },
      { name: "Lukas", country: "DE", mins: 1, photo: "theo" },
      { name: "Sana", country: "SO", mins: 0, photo: "amara" },
      { name: "Halima", country: "ET", mins: 3, photo: "leila" },
      { name: "Chris", country: "GB", mins: 0, photo: "callum" },
      { name: "Zawadi", country: "ZM", mins: 5, photo: "carmen" },
      { name: "Jean", country: "CM", mins: 0, photo: "musa" },
      { name: "Marta", country: "DE", mins: 7, photo: "elise" },
      { name: "Tendo", country: "UG", mins: 2, photo: "kojo" },
      { name: "Ines", country: "FR", mins: 0, photo: "leila" },
      { name: "Dalmar", country: "SO", mins: 4, photo: "juma" },
      { name: "Ruth", country: "RW", mins: 0, photo: "amara" },
      { name: "Nuru", country: "BI", mins: 8, photo: "nia" }
    ];
    var messages = [
      { name: "Nia", country: "KE", mins: 0, text: "Habari from Nairobi. Swahili or English, either is fine." },
      { name: "Yara", country: "TZ", mins: 0, text: "Karibu. I can practise Swahili with you for a few minutes." },
      { name: "Baraka", country: "RW", mins: 0, text: "Muraho from Kigali. A short Kinyarwanda greeting is a good start." },
      { name: "Callum", country: "GB", mins: 0, text: "Hello. Can we chat in English for a few minutes?" },
      { name: "Kojo", country: "GH", mins: 4, text: "Hello from Accra. English is perfect, and I know a little Twi." },
      { name: "Ade", country: "NG", mins: 0, text: "Hello from Lagos. I can share a simple Yoruba greeting." },
      { name: "Leila", country: "TZ", mins: 0, text: "I would like to practise English with someone outside Tanzania." },
      { name: "Amara", country: "UG", mins: 0, text: "Hello from Kampala. English, and a little Luganda if you want." },
      { name: "Halima", country: "ET", mins: 3, text: "Selam from Addis. Can we mix Amharic and English?" },
      { name: "Theo", country: "NL", mins: 6, text: "I want to learn a few words of Kinyarwanda." },
      { name: "Achieng", country: "KE", mins: 5, text: "Habari. I stepped away, but Swahili practice is still open." },
      { name: "Zawadi", country: "ZM", mins: 5, text: "Hello from Lusaka. I was here a few minutes ago." },
      { name: "Marta", country: "DE", mins: 7, text: "Hallo. I would love to practise Kinyarwanda slowly." },
      { name: "Jean", country: "CM", mins: 0, text: "Hello from Douala. English or French is fine." },
      { name: "Carmen", country: "US", mins: 0, text: "How do you say thank you in Swahili?" },
      { name: "Sana", country: "SO", mins: 0, text: "Hello from Mogadishu. Shall we chat in English?" },
      { name: "Nora", country: "NO", mins: 4, text: "Hello from Oslo. Can we practise English together?" },
      { name: "Elise", country: "FR", mins: 1, text: "Bonjour. Can we chat in English and a little Swahili?" },
      { name: "Pendo", country: "TZ", mins: 6, text: "Karibu. I can help with Swahili when I am back." },
      { name: "Tendo", country: "UG", mins: 2, text: "Hello from Uganda. English is a good place to start." },
      { name: "Nuru", country: "BI", mins: 8, text: "Hello from Burundi. I would like friends in Kenya and Rwanda." },
      { name: "Jordan", country: "US", mins: 8, text: "I popped in earlier. Anyone up for a short Swahili chat?" },
      { name: "Ines", country: "FR", mins: 0, text: "I am online now. Let's try a short English chat." },
      { name: "Dalmar", country: "SO", mins: 4, text: "Hello. I can practise English with you." },
      { name: "Ruth", country: "RW", mins: 0, text: "Muraho. I can help with a Kinyarwanda greeting." },
      { name: "Lukas", country: "DE", mins: 1, text: "I would like to learn Kinyarwanda greetings." },
      { name: "Juma", country: "KE", mins: 2, text: "I was active a few minutes ago. Swahili or English works." },
      { name: "Chris", country: "GB", mins: 0, text: "Hello from Manchester. Happy to practise English." },
      { name: "Musa", country: "UG", mins: 3, text: "Hello. I can stay for a short Luganda and English chat." }
    ];
    var tickerIcons = {
      join: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6" cy="5.2" r="2.1" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.6 13c.4-2.1 1.8-3.2 3.4-3.2s3 .1 3.4 3.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M11 6.2v3.6M9.2 8h3.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      register: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2.4" width="10" height="11.2" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.4 6.4h5.2M5.4 9h3.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
      chat: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.8 3.2h10.4v6.8H6.4L2.8 12.6V3.2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      activity: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2l1.4 3 3.3.4-2.4 2.2.7 3.3L8 9.5 4.9 11.1l.7-3.3L3.2 5.6l3.3-.4z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
      bonus: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2.4" y="7" width="11.2" height="6.4" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 7v6.4M2.4 9.2h11.2" stroke="currentColor" stroke-width="1.3"/><path d="M8 7C6.8 4.8 4.6 5 4.6 6.4S7 7 8 7s2.4-1.4 3.4-.6S9.2 4.8 8 7z" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>'
    };
    var activities = [
      { country: "RW", kind: "join", text: "Baraka from Rwanda joins Vumbela." },
      { country: "KE", kind: "register", text: "Nia from Kenya registers an account." },
      { country: "TZ", kind: "chat", text: "Yara from Tanzania opens a Swahili chat." },
      { country: "NG", kind: "chat", text: "Ade from Nigeria says hello in English." },
      { country: "GH", kind: "activity", text: "Kojo from Ghana tries a language activity." },
      { country: "ET", kind: "join", text: "Halima from Ethiopia joins Vumbela." },
      { country: "DE", kind: "chat", text: "Marta from Germany practises Kinyarwanda." },
      { country: "GB", kind: "activity", text: "Callum from the UK tries an activity." },
      { country: "RW", kind: "chat", text: "Ruth from Rwanda shares a Kinyarwanda greeting." },
      { country: "FR", kind: "register", text: "Elise from France registers an account." },
      { country: "UG", kind: "bonus", text: "Amara from Uganda may qualify for UGX 15,000." },
      { country: "CM", kind: "join", text: "Jean from Cameroon joins Vumbela." }
    ];
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function personByName(name) {
      for (var i = 0; i < people.length; i++) {
        if (people[i].name === name) return people[i];
      }
      return people[0];
    }

    function soften(node) {
      if (reduce || !node) return;
      node.classList.remove("lgc-soft");
      void node.offsetWidth;
      node.classList.add("lgc-soft");
    }

    function portrait(sizeClass) {
      var box = document.createElement("div");
      box.className = "lgc-avatar " + sizeClass;
      var img = document.createElement("img");
      img.alt = "";
      img.width = 160;
      img.height = 160;
      img.decoding = "async";
      box.appendChild(img);
      var dot = document.createElement("span");
      dot.className = "lgc-presence";
      dot.setAttribute("aria-hidden", "true");
      box.appendChild(dot);
      return box;
    }

    function flagNode() {
      var img = document.createElement("img");
      img.className = "lgc-flag";
      img.alt = "";
      img.width = 18;
      img.height = 12;
      return img;
    }

    function setFlag(img, code) {
      var next = "/assets/flags/" + code.toLowerCase() + ".svg";
      if (img.getAttribute("src") !== next) img.src = next;
    }

    var knownPhotos = { nia: 1, juma: 1, leila: 1, kojo: 1, yara: 1, theo: 1, carmen: 1, musa: 1, amara: 1, jordan: 1, elise: 1, callum: 1 };

    function setPortrait(box, person) {
      var img = box.querySelector("img");
      var key = (person.photo || person.name).toLowerCase();
      var next = knownPhotos[key] ? "/assets/promo/" + key + ".jpg" : "/assets/promo/fallback.jpg";
      if (img.getAttribute("src") === next) return;
      img.onerror = function () {
        img.onerror = null;
        img.src = "/assets/promo/fallback.jpg";
      };
      img.src = next;
    }

    function statusLabel(mins) {
      return mins ? mins + " min ago" : "Online";
    }

    for (var m = 0; m < 5; m++) {
      var item = document.createElement("li");
      item.className = "lgc-member";
      item.appendChild(portrait("lgc-avatar-lg"));
      var name = document.createElement("span");
      name.className = "lgc-member-name";
      item.appendChild(name);
      item.appendChild(flagNode());
      var memberStatus = document.createElement("span");
      memberStatus.className = "lgc-member-status";
      item.appendChild(memberStatus);
      membersEl.appendChild(item);
    }

    for (var r = 0; r < 3; r++) {
      var row = document.createElement("article");
      row.className = "lgc-row";
      row.appendChild(portrait("lgc-avatar-sm"));
      var body = document.createElement("div");
      var who = document.createElement("p");
      who.className = "lgc-who";
      var strong = document.createElement("strong");
      who.appendChild(strong);
      who.appendChild(flagNode());
      var online = document.createElement("span");
      online.className = "lgc-online";
      who.appendChild(online);
      var pill = document.createElement("span");
      pill.className = "lgc-status-pill";
      var pip = document.createElement("i");
      pip.setAttribute("aria-hidden", "true");
      pill.appendChild(pip);
      var pillLabel = document.createElement("span");
      pill.appendChild(pillLabel);
      who.appendChild(pill);
      var msg = document.createElement("p");
      msg.className = "lgc-msg";
      body.appendChild(who);
      body.appendChild(msg);
      row.appendChild(body);
      feed.appendChild(row);
    }

    var typing = document.createElement("p");
    typing.className = "lgc-typing";
    typing.setAttribute("data-live-typing", "");
    typing.innerHTML = '<span data-typing-name></span><span>is typing</span><span class="lgc-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    feed.insertAdjacentElement("afterend", typing);

    function iconNode(kind) {
      var wrap = document.createElement("span");
      wrap.className = "lgc-tick-icon lgc-tick-" + kind;
      wrap.innerHTML = tickerIcons[kind] || tickerIcons.join;
      return wrap;
    }

    function addTickerSet(hidden) {
      activities.forEach(function (item) {
        var tick = document.createElement("span");
        tick.className = "lgc-tick";
        if (hidden) tick.setAttribute("aria-hidden", "true");
        tick.appendChild(iconNode(item.kind));
        var flag = flagNode();
        setFlag(flag, item.country);
        tick.appendChild(flag);
        var label = document.createElement("span");
        label.className = "lgc-tick-text";
        label.textContent = item.text;
        tick.appendChild(label);
        tickerTrack.appendChild(tick);
      });
    }
    if (tickerTrack) {
      addTickerSet(false);
      addTickerSet(true);
    }

    function paintMembers(animate) {
      var slots = membersEl.children;
      for (var i = 0; i < slots.length; i++) {
        var person = people[(peopleStart + i) % people.length];
        var slot = slots[i];
        var nameEl = slot.querySelector(".lgc-member-name");
        var statusEl = slot.querySelector(".lgc-member-status");
        var label = statusLabel(person.mins);
        if (nameEl.textContent === person.name && statusEl.textContent === label) continue;
        var avatar = slot.querySelector(".lgc-avatar");
        setPortrait(avatar, person);
        avatar.classList.toggle("is-online", !person.mins);
        avatar.classList.toggle("is-recent", !!person.mins);
        var dot = avatar.querySelector(".lgc-presence");
        dot.classList.toggle("is-recent", !!person.mins);
        nameEl.textContent = person.name;
        statusEl.textContent = label;
        statusEl.classList.toggle("is-recent", !!person.mins);
        setFlag(slot.querySelector(".lgc-flag"), person.country);
        if (animate) soften(slot);
      }
    }

    function paintMessages(animate) {
      var rows = feed.children;
      for (var i = 0; i < rows.length; i++) {
        var sample = messages[(messageStart + i) % messages.length];
        var row = rows[i];
        var strong = row.querySelector("strong");
        var label = statusLabel(sample.mins);
        var pill = row.querySelector(".lgc-status-pill");
        if (strong.textContent === sample.name && row.querySelector(".lgc-msg").textContent === sample.text && pill.textContent === label) continue;
        setPortrait(row.querySelector(".lgc-avatar"), personByName(sample.name));
        var dot = row.querySelector(".lgc-presence");
        if (dot) dot.classList.toggle("is-recent", !!sample.mins);
        strong.textContent = sample.name;
        setFlag(row.querySelector(".lgc-flag"), sample.country);
        row.querySelector(".lgc-online").setAttribute("aria-label", label);
        pill.classList.toggle("is-recent", !!sample.mins);
        pill.querySelector("span").textContent = label;
        row.querySelector(".lgc-msg").textContent = sample.text;
        if (animate) soften(row.querySelector(".lgc-msg"));
      }
    }

    function paintCount(animate) {
      var next = counts[countIndex] + "+";
      if (countEl.textContent === next) return;
      countEl.textContent = next;
      if (animate) soften(countEl);
    }

    function paintTyping() {
      var person = people[(messageStart + 3) % people.length];
      var nameEl = typing.querySelector("[data-typing-name]");
      if (!nameEl || nameEl.textContent === person.name) return;
      nameEl.textContent = person.name;
    }

    function tick(animate) {
      paintMembers(animate);
      paintMessages(animate);
      paintTyping();
      paintCount(animate);
    }

    tick(false);
    window.setInterval(function () {
      peopleStart = (peopleStart + 1) % people.length;
      messageStart = (messageStart + 1) % messages.length;
      countIndex = (countIndex + 1) % counts.length;
      tick(true);
    }, 2000);
  }

  function ensureCountries(done) {
    if (window.VUMBELA_COUNTRIES) return done();
    var loader = document.createElement("script");
    loader.src = "/assets/countries.js";
    loader.onload = done;
    document.head.appendChild(loader);
  }

  function initCountryPage() {
    var root = document.querySelector("[data-country-page]");
    if (!root) return;
    ensureCountries(function () { buildCountryPage(root); });
  }

  function buildCountryPage(root) {
    var SESSION_KEY = "vumbela.chat.session";
    var localFlags = { US: 1, CA: 1, DE: 1, GB: 1, AU: 1, FR: 1, NL: 1, SE: 1, NO: 1, IT: 1, UG: 1, KE: 1, TZ: 1, RW: 1, BI: 1, SS: 1, SO: 1, CD: 1, ET: 1, ER: 1, DJ: 1, ZM: 1, BW: 1, NG: 1, GH: 1, CM: 1 };
    var list = root.querySelector("[data-country-list]");
    var search = root.querySelector("[data-country-search]");
    var empty = root.querySelector("[data-country-empty]");
    var continueBtn = root.querySelector("[data-country-continue]");
    var note = root.querySelector("[data-country-suggest]");
    var suggested = null;
    var picked = null;
    try { picked = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { picked = null; }
    if (picked && picked.code) continueBtn.disabled = false;

    function flagEmoji(code) {
      if (!code || code.length !== 2) return "";
      return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
    }

    function countryByCode(code) {
      for (var i = 0; i < window.VUMBELA_COUNTRIES.length; i++) {
        if (window.VUMBELA_COUNTRIES[i][0] === code) return window.VUMBELA_COUNTRIES[i];
      }
      return null;
    }

    function countryButton(row) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "option");
      var flag = document.createElement("span");
      flag.className = "v-flag";
      flag.setAttribute("aria-hidden", "true");
      if (localFlags[row[0]]) {
        var img = document.createElement("img");
        img.src = "/assets/flags/" + row[0].toLowerCase() + ".svg";
        img.alt = "";
        img.width = 20;
        img.height = 14;
        flag.appendChild(img);
      } else {
        flag.textContent = flagEmoji(row[0]);
      }
      var name = document.createElement("span");
      name.textContent = row[1];
      btn.appendChild(flag);
      btn.appendChild(name);
      if (suggested && suggested.code === row[0] && !search.value.trim()) {
        var hint = document.createElement("span");
        hint.className = "v-suggest";
        hint.textContent = "Suggested";
        btn.appendChild(hint);
      }
      btn.addEventListener("click", function () {
        picked = { code: row[0], name: row[1], language: practiceLanguage(row) };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(picked));
        window.location.href = "/chat/free/";
      });
      return btn;
    }

    function renderCountries() {
      var q = search.value.trim().toLowerCase();
      list.innerHTML = "";
      var shown = 0;
      var rows = window.VUMBELA_COUNTRIES.filter(function (row) {
        if (!q) return true;
        return row[1].toLowerCase().indexOf(q) !== -1 || row[0].toLowerCase().indexOf(q) !== -1;
      });
      if (!q && suggested) {
        rows = rows.filter(function (row) { return row[0] !== suggested.code; });
        var top = countryByCode(suggested.code);
        if (top) rows.unshift(top);
      }
      rows.forEach(function (row) {
        var li = document.createElement("li");
        var btn = countryButton(row);
        if (picked && picked.code === row[0]) btn.setAttribute("aria-selected", "true");
        li.appendChild(btn);
        list.appendChild(li);
        shown += 1;
      });
      empty.hidden = shown !== 0;
      if (!shown) continueBtn.disabled = true;
    }

    search.addEventListener("input", function () {
      picked = null;
      continueBtn.disabled = true;
      renderCountries();
    });

    function suggestCountry(code) {
      var row = countryByCode(code);
      if (!row) return;
      suggested = { code: row[0], name: row[1], language: practiceLanguage(row) };
      if (note) note.textContent = "Suggested country: " + suggested.name + ". You can choose a different country.";
      if (!picked) {
        picked = { code: suggested.code, name: suggested.name, language: suggested.language };
        continueBtn.disabled = false;
      }
      renderCountries();
    }

    var zones = {
      "Africa/Kampala": "UG", "Africa/Nairobi": "KE", "Africa/Dar_es_Salaam": "TZ", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA",
      "Africa/Kigali": "RW", "Africa/Bujumbura": "BI", "Africa/Addis_Ababa": "ET", "Africa/Accra": "GH", "Africa/Mogadishu": "SO",
      "Africa/Juba": "SS", "Africa/Lusaka": "ZM", "Africa/Harare": "ZW", "Africa/Maputo": "MZ", "Africa/Blantyre": "MW",
      "Africa/Gaborone": "BW", "Africa/Windhoek": "NA", "Africa/Cairo": "EG", "Africa/Casablanca": "MA", "Africa/Algiers": "DZ",
      "Africa/Tunis": "TN", "Africa/Tripoli": "LY", "Africa/Khartoum": "SD", "Africa/Dakar": "SN", "Africa/Abidjan": "CI",
      "Africa/Douala": "CM", "Africa/Kinshasa": "CD", "Africa/Lubumbashi": "CD", "Africa/Luanda": "AO", "Africa/Bamako": "ML",
      "Europe/London": "GB", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Rome": "IT", "Europe/Amsterdam": "NL",
      "America/New_York": "US", "America/Chicago": "US", "America/Los_Angeles": "US", "America/Toronto": "CA",
      "Australia/Sydney": "AU", "Asia/Kolkata": "IN", "Asia/Dubai": "AE", "Asia/Tokyo": "JP"
    };
    var code = "";
    try { code = zones[Intl.DateTimeFormat().resolvedOptions().timeZone] || ""; } catch (e) { code = ""; }
    renderCountries();
    suggestCountry(code);
    continueBtn.addEventListener("click", function () {
      if (!picked || !picked.code) return;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(picked));
      window.location.href = "/chat/free/";
    });
    search.focus();
  }

  function initFreeChat() {
    var root = document.querySelector("[data-free-chat]");
    if (!root) return;
    var SESSION_KEY = "vumbela.chat.session";
    var session = null;
    try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { session = null; }
    if (!session || !session.code || !session.name) {
      window.location.replace("/chat/country/");
      return;
    }
    ensureCountries(function () { buildFreeChat(root, session); });
  }

  function buildFreeChat(root, session) {
    var FREE_LIMIT = 3;
    var SESSION_KEY = "vumbela.chat.session";
    var MESSAGE_KEY = "vumbela.chat.inbox";
    var QUOTA_URL = "/api/chat-quota/";
    var localFlags = { US: 1, CA: 1, DE: 1, GB: 1, AU: 1, FR: 1, NL: 1, SE: 1, NO: 1, IT: 1, UG: 1, KE: 1, TZ: 1, RW: 1, BI: 1, SS: 1, SO: 1, CD: 1, ET: 1, ER: 1, DJ: 1, ZM: 1, BW: 1, NG: 1, GH: 1, CM: 1 };
    var compose = root.querySelector("[data-free-compose]");
    var sending = false;
    var serverUsed = 0;

    function flagEmoji(code) {
      if (!code || code.length !== 2) return "";
      return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
    }
    function readSession() {
      try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return session; }
    }
    function writeSession(value) {
      session = value;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    }
    function readMessages() {
      try {
        var data = JSON.parse(localStorage.getItem(MESSAGE_KEY) || "");
        if (!data || !Array.isArray(data.messages)) return { messages: [] };
        return data;
      } catch (e) { return { messages: [] }; }
    }
    var holdReply = false;
    var replyPhase = "";
    var greetingShown = readMessages().messages.length > 0;
    try {
      if (sessionStorage.getItem("vumbela.chat.greeted") === session.code) greetingShown = true;
    } catch (e) {}
    var replyTimers = [];
    function clearReplyTimers() {
      replyTimers.forEach(function (timer) { window.clearTimeout(timer); });
      replyTimers = [];
    }
    function releaseSend() {
      sending = false;
      var sendBtn = compose.querySelector("[data-chat-send]");
      if (sendBtn) sendBtn.disabled = false;
    }
    function stageReply(kind) {
      clearReplyTimers();
      replyPhase = "typing";
      if (kind === "answer") holdReply = true;
      paintOwn();
      replyTimers.push(window.setTimeout(function () {
        replyPhase = "sending";
        paintOwn();
      }, 10000));
      replyTimers.push(window.setTimeout(function () {
        replyPhase = "";
        holdReply = false;
        if (kind === "greeting") {
          greetingShown = true;
          try { sessionStorage.setItem("vumbela.chat.greeted", session.code); } catch (e) {}
        }
        paintOwn();
        releaseSend();
      }, 13000));
    }
    var WORDS = {
      Swahili: { hello: "habari", thanks: "asante" },
      Luganda: { hello: "oli otya", thanks: "webale" },
      Kinyarwanda: { hello: "muraho", thanks: "murakoze" },
      Kirundi: { hello: "bite", thanks: "urakoze" },
      English: { hello: "hello", thanks: "thank you" },
      French: { hello: "bonjour", thanks: "merci" },
      Arabic: { hello: "marhaba", thanks: "shukran" },
      Amharic: { hello: "selam", thanks: "ameseginalehu" },
      Yoruba: { hello: "bawo", thanks: "o se" },
      Igbo: { hello: "ndewo", thanks: "daalu" },
      Hausa: { hello: "sannu", thanks: "na gode" },
      Akan: { hello: "maakye", thanks: "medaase" },
      Zulu: { hello: "sawubona", thanks: "ngiyabonga" },
      Xhosa: { hello: "molo", thanks: "enkosi" },
      Sesotho: { hello: "dumela", thanks: "kea leboha" },
      Setswana: { hello: "dumela", thanks: "ke a leboga" },
      Afrikaans: { hello: "hallo", thanks: "dankie" },
      Shona: { hello: "mhoro", thanks: "ndatenda" },
      Somali: { hello: "salaam", thanks: "mahadsanid" },
      Lingala: { hello: "mbote", thanks: "matondi" },
      Portuguese: { hello: "olá", thanks: "obrigado" },
      Spanish: { hello: "hola", thanks: "gracias" },
      German: { hello: "hallo", thanks: "danke" },
      Italian: { hello: "ciao", thanks: "grazie" },
      Dutch: { hello: "hallo", thanks: "dank je" },
      Chinese: { hello: "nǐ hǎo", thanks: "xiè xie" },
      Japanese: { hello: "konnichiwa", thanks: "arigatō" },
      Korean: { hello: "annyeong", thanks: "gomawo" },
      Hindi: { hello: "namaste", thanks: "dhanyavaad" },
      Urdu: { hello: "assalam o alaikum", thanks: "shukriya" },
      Bengali: { hello: "nomoshkar", thanks: "dhonnobad" },
      Russian: { hello: "privet", thanks: "spasibo" },
      Turkish: { hello: "merhaba", thanks: "teşekkürler" },
      Greek: { hello: "geia", thanks: "efcharistó" },
      Polish: { hello: "cześć", thanks: "dziękuję" },
      Swedish: { hello: "hej", thanks: "tack" },
      Norwegian: { hello: "hei", thanks: "takk" },
      Danish: { hello: "hej", thanks: "tak" },
      Finnish: { hello: "hei", thanks: "kiitos" },
      Indonesian: { hello: "halo", thanks: "terima kasih" },
      Malay: { hello: "hello", thanks: "terima kasih" },
      Thai: { hello: "sawasdee", thanks: "khop khun" },
      Vietnamese: { hello: "xin chào", thanks: "cảm ơn" },
      Filipino: { hello: "kamusta", thanks: "salamat" },
      Persian: { hello: "salam", thanks: "moteshakeram" },
      Wolof: { hello: "nanga def", thanks: "jërëjëf" },
      Chichewa: { hello: "moni", thanks: "zikomo" },
      Bemba: { hello: "muli shani", thanks: "natotela" }
    };
    function clipChat(text) {
      var t = String(text || "").replace(/\s+/g, " ").trim();
      if (t.length > 60) t = t.slice(0, 60).trim() + "...";
      return t;
    }
    function partnerName() {
      return partner && partner.name ? partner.name : "there";
    }
    function partnerPlace() {
      return partner && partner.place ? partner.place : "abroad";
    }
    function ensureChatStyle() {
      if (session.chatStyle === "chat" || session.chatStyle === "learn") return session.chatStyle;
      session.chatStyle = Math.random() < 0.5 ? "chat" : "learn";
      writeSession(session);
      return session.chatStyle;
    }
    function hear(text) {
      var raw = String(text || "").replace(/\s+/g, " ").trim();
      var t = raw.toLowerCase();
      return {
        raw: raw,
        t: t,
        greeting: /^(hi|hello|hey|hiya|yo|good morning|good afternoon|good evening|habari|bonjour|hola|ciao|hallo|muraho|sawubona|selam)\b/.test(t),
        how: /\b(how are you|how r you|how're you|how's it going|how is your day|how do you do|what'?s up|whats up|wassup)\b/.test(t) || /^(fine|good|great|well|not bad|i am fine|i'm fine|im fine|i am good|i'm good|am good|am fine)\b/.test(t),
        yes: /^(yes|yeah|yep|yup|ok|okay|sure|of course|correct|right|ndio|sawa|ndiyo|oui|si)\b/.test(t),
        no: /^(no|nope|nah|not really|hapana|non)\b/.test(t),
        thanks: /\b(thank|thanks|asante|webale|merci|gracias)\b/.test(t),
        bye: /\b(bye|goodbye|see you|good night|take care)\b/.test(t),
        name: /\b(?:my name is|i am called|i'm called|call me)\s+([A-Za-z][A-Za-z'\- ]{1,24})/i.exec(raw),
        iam: /^(?:i am|i'm|im)\s+([A-Za-z][A-Za-z'\-]{1,20})\s*[.!]?\s*$/i.exec(raw),
        from: /\b(?:i am from|i'm from|im from|i live in)\b\s+(.{2,40})/i.exec(raw),
        like: /\b(?:i like|i love|i enjoy)\s+(.{2,40})/i.exec(raw),
        food: /\b(food|eat|eating|hungry|lunch|dinner|breakfast|rice|chapati|ugali|matoke|pizza|tea|coffee)\b/.test(t),
        weather: /\b(weather|rain|sunny|hot|cold|wind)\b/.test(t),
        work: /\b(work|job|school|study|student|class|office)\b/.test(t),
        music: /\b(music|song|sing)\b/.test(t),
        sport: /\b(football|soccer|sport|game|match)\b/.test(t),
        family: /\b(family|mother|father|mum|mom|dad|sister|brother|kids|children)\b/.test(t),
        question: /\?\s*$/.test(t) || /^(what|where|who|why|when|how|which|can you|do you|are you)\b/.test(t)
      };
    }
    function ownName(heard) {
      if (heard.name) return heard.name[1].replace(/\s+/g, " ").trim();
      if (!heard.iam) return "";
      var word = heard.iam[1].toLowerCase();
      if (/^(fine|good|ok|okay|well|great|tired|here|happy|busy|from|in)$/.test(word)) return "";
      return heard.iam[1];
    }
    function chatLine(index, userText) {
      var name = partnerName();
      var place = partnerPlace();
      var home = session.name || "your country";
      if (!index) {
        var opens = [
          "Hi, I am " + name + " from " + place + ". How is your day going?",
          "Hello, I am " + name + ". I am in " + place + ". What are you doing today?",
          "Hi, I am " + name + " from " + place + ". Nice to meet someone from " + home + ". What would you like to talk about?"
        ];
        return opens[((name.charCodeAt(0) || 0) + (session.code ? session.code.charCodeAt(0) : 0)) % opens.length];
      }
      var heard = hear(userText);
      var who = ownName(heard);
      if (heard.bye) return "It was good talking with you. Take care.";
      if (heard.thanks) return "You are welcome. What else is happening with you today?";
      if (heard.how) return "I am doing well, thank you. How is your day in " + home + "?";
      if (who) return "Nice to meet you, " + who + ". I am " + name + " from " + place + ". What do you enjoy doing?";
      if (heard.from) return "Thanks for telling me. I am in " + place + ". What is a normal day like for you?";
      if (heard.like) return "That is a nice thing to enjoy. What do you like most about " + clipChat(heard.like[1]) + "?";
      if (heard.food) return "That sounds good. Do you usually have that at home?";
      if (heard.weather) return "I hope the weather is kind where you are. It is an ordinary day here in " + place + ".";
      if (heard.work) return "That sounds busy. Do you enjoy it?";
      if (heard.music) return "I like music too. What do you listen to?";
      if (heard.sport) return "That sounds fun. Do you play, or do you watch?";
      if (heard.family) return "Family matters. Are they close by?";
      if (heard.yes) return index === 1 ? "Good. Tell me a little more about your day." : "I am glad. What are you hoping to do later?";
      if (heard.no) return "That is all right. What would you rather talk about?";
      if (heard.greeting) return "Hello. I am " + name + ". How are you today?";
      if (/\b(pay|payment|money|withdraw|bonus|earn)\b/.test(heard.t)) return "I am just here to chat. How is your day going?";
      if (heard.question) {
        if (/\b(where|from)\b/.test(heard.t)) return "I am in " + place + ". Where are you chatting from?";
        if (/\b(name|who are you|who're you)\b/.test(heard.t)) return "I am " + name + ", from " + place + ". What is your name?";
        if (/\b(age|old)\b/.test(heard.t)) return "I would rather talk about the day. What are you doing right now?";
        if (/\b(language|speak)\b/.test(heard.t)) return "I am writing in English here. Which language do you use at home?";
        return "Good question. I am here for an ordinary chat from " + place + ". What about you?";
      }
      if (index === 1) return "Thanks for that. What is something you like about " + home + "?";
      if (index === 2) return "That is interesting. Is that part of your usual day?";
      return "I am glad we are talking. Tell me one more thing about your day.";
    }
    function learnLine(language, index, userText) {
      var name = partnerName();
      var place = partnerPlace();
      var words = WORDS[language] || { hello: "", thanks: "" };
      var hello = words.hello;
      var thanks = words.thanks;
      var helloAsk = hello ? "Is " + hello + " how you say hello in " + language + "?" : "Can you type hello in " + language + "?";
      var thanksAsk = thanks ? "Does " + thanks + " mean thank you?" : "What is the word for thank you in " + language + "?";
      if (!index) return "Hi, I am " + name + " from " + place + ". I want to learn " + language + ". Can you help me practice in this chat?";
      var heard = hear(userText);
      var who = ownName(heard);
      if (heard.bye) return "Thank you for the practice. Take care.";
      if (heard.no) return "That is okay. If you have a moment, could you still type hello in " + language + "?";
      if (hello && heard.t.indexOf(hello) !== -1) return "Yes, " + hello + ". I will use that for hello. " + thanksAsk;
      if (thanks && heard.t.indexOf(thanks) !== -1) return "Thank you. I have " + thanks + " now. Can you use it in one short sentence?";
      if (heard.how) return "I am well, thank you. How do I ask that in " + language + "?";
      if (who) return "Nice to meet you, " + who + ". I am " + name + ". " + helloAsk;
      if (heard.yes) return index === 1 ? "Thank you. " + helloAsk : "Good. " + thanksAsk;
      if (heard.greeting) return "Hello. I want to answer in " + language + ". " + helloAsk;
      if (heard.food) return "That sounds nice. What is the " + language + " word for food?";
      if (heard.weather) return "I hope the weather is good there. How do I say that in " + language + "?";
      if (heard.like) return "That is good to hear. Can you tell me the " + language + " word for it?";
      if (heard.question && /\b(who|name)\b/.test(heard.t)) return "I am " + name + " from " + place + ". I am here to learn " + language + ". What is your name?";
      if (heard.question && /\bwhere\b/.test(heard.t)) return "I am in " + place + ". Can you still show me one simple " + language + " word?";
      if (heard.raw && heard.raw.length <= 24 && heard.raw.indexOf(" ") === -1) return "Is " + heard.raw + " a " + language + " word I should learn?";
      if (index === 1) return "Thank you for writing. " + helloAsk;
      if (index === 2) return "I am following you. " + thanksAsk;
      return "This is helping. Please type one short " + language + " line I can copy.";
    }
    function lineFor(language, index, countryName, userText) {
      if (ensureChatStyle() === "chat") return chatLine(index, userText);
      return learnLine(language, index, userText);
    }
    function pickPartner(code) {
      var pool = [
        { name: "Carmen", country: "US", place: "the United States", photo: "carmen" },
        { name: "Marta", country: "DE", place: "Germany", photo: "elise" },
        { name: "Elise", country: "FR", place: "France", photo: "elise" },
        { name: "Nora", country: "NO", place: "Norway", photo: "elise" },
        { name: "Callum", country: "GB", place: "the United Kingdom", photo: "callum" },
        { name: "Theo", country: "NL", place: "the Netherlands", photo: "theo" },
        { name: "Lukas", country: "DE", place: "Germany", photo: "theo" },
        { name: "Jordan", country: "US", place: "the United States", photo: "jordan" }
      ];
      var n = (code.charCodeAt(0) || 0) + (code.charCodeAt(1) || 0);
      for (var i = 0; i < pool.length; i++) {
        var person = pool[(n + i) % pool.length];
        if (person.country !== code) return person;
      }
      return pool[0];
    }
    (function alignCountryLanguage() {
      if (!window.VUMBELA_COUNTRIES || readMessages().messages.length) return;
      var row = null;
      var i;
      for (i = 0; i < window.VUMBELA_COUNTRIES.length; i += 1) {
        if (window.VUMBELA_COUNTRIES[i][0] === session.code) { row = window.VUMBELA_COUNTRIES[i]; break; }
      }
      var local = practiceLanguage(row);
      if (local && session.language !== local) {
        session.language = local;
        writeSession(session);
      }
    })();
    var partner = pickPartner(session.code);
    function usedCount() { return Math.max(readMessages().messages.length, serverUsed); }
    function remaining() { return Math.max(0, FREE_LIMIT - usedCount()); }
    function countLabel() {
      var left = remaining();
      return left === 1 ? "1 free message remaining." : left + " free messages remaining.";
    }
    function paintCount() {
      var el = compose.querySelector("[data-chat-count]");
      if (el) el.textContent = countLabel();
    }
    function paintOwn() {
      var feed = compose.querySelector("[data-own-feed]");
      var language = session.language || "English";
      var saved = readMessages().messages;
      var lines = [];
      if (greetingShown) lines.push({ role: "partner", text: lineFor(language, 0, session.name) });
      saved.forEach(function (item, index) {
        lines.push({ role: "you", text: item.text, country: item.country || session.code });
        var waiting = holdReply && index === saved.length - 1;
        if (!waiting) lines.push({ role: "partner", text: lineFor(language, index + 1, session.name, item.text) });
      });
      feed.innerHTML = "";
      lines.forEach(function (item) {
        var row = document.createElement("div");
        row.className = "bubble-row " + (item.role === "you" ? "is-mine" : "is-them");
        var msg = document.createElement("p");
        msg.textContent = item.text;
        row.appendChild(msg);
        feed.appendChild(row);
      });
      if (replyPhase) {
        var typing = document.createElement("div");
        typing.className = "bubble-row is-them";
        var status = document.createElement("p");
        if (replyPhase === "sending") {
          status.className = "typing-status";
          status.textContent = "Sending";
        } else {
          status.className = "typing-dots";
          status.setAttribute("aria-label", partner.name + " is typing");
          status.innerHTML = "<i></i><i></i><i></i>";
        }
        typing.appendChild(status);
        feed.appendChild(typing);
      }
      feed.scrollTop = saved.length ? feed.scrollHeight : 0;
    }
    function paintLanguages() {
      var wrap = compose.querySelector("[data-chat-langs]");
      wrap.innerHTML = "";
      var country = window.VUMBELA_COUNTRIES.filter(function (row) { return row[0] === session.code; })[0];
      var languages = country ? country.slice(2) : ["English"];
      if (languages.indexOf(session.language) === -1) session.language = languages[0];
      languages.forEach(function (language) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = language;
        if (language === session.language) btn.className = "is-on";
        btn.addEventListener("click", function () {
          session.language = language;
          writeSession(session);
          paintLanguages();
          paintOwn();
        });
        wrap.appendChild(btn);
      });
      var nameEl = compose.querySelector("[data-inbox-name]");
      if (nameEl) nameEl.textContent = partner.name;
      var placeEl = compose.querySelector("[data-inbox-place]");
      if (placeEl) placeEl.textContent = partner.place;
      var flagEl = compose.querySelector("[data-inbox-flag]");
      if (flagEl) {
        flagEl.innerHTML = "";
        if (localFlags[partner.country]) {
          var flag = document.createElement("img");
          flag.alt = "";
          flag.width = 18;
          flag.height = 12;
          flag.src = "/assets/flags/" + partner.country.toLowerCase() + ".svg";
          flagEl.appendChild(flag);
        } else {
          flagEl.textContent = flagEmoji(partner.country);
        }
      }
      var avatar = compose.querySelector("[data-inbox-avatar]");
      if (avatar && !avatar.querySelector("img")) {
        var photo = document.createElement("img");
        photo.alt = "";
        photo.src = "/assets/promo/" + partner.photo + ".jpg";
        photo.onerror = function () { photo.onerror = null; photo.src = "/assets/promo/fallback.jpg"; };
        avatar.appendChild(photo);
        var live = document.createElement("span");
        live.className = "inbox-live";
        live.setAttribute("aria-hidden", "true");
        avatar.appendChild(live);
      }
    }
    function applyQuota(data) {
      if (!data || !Array.isArray(data.messages)) return;
      var incoming = data.messages.filter(function (item) { return item && item.text; }).slice(0, FREE_LIMIT);
      if (incoming.length >= readMessages().messages.length) {
        try { localStorage.setItem(MESSAGE_KEY, JSON.stringify({ messages: incoming })); } catch (e) {}
      }
      serverUsed = Math.max(typeof data.used === "number" ? data.used : incoming.length, readMessages().messages.length);
      paintOwn();
      paintCount();
    }
    var regCard = document.createElement("div");
    regCard.innerHTML = '<h2 id="reg-title">Enjoying your conversation? 😊</h2><p class="lede">You\'ve used your 3 free messages!</p><p>Create your free account to continue chatting with people worldwide, connect with new friends and access earning opportunities.</p><ul class="v-benefits"><li>Continue chatting according to your account access.</li><li>Connect with people around the world.</li><li>Teach foreigners Swahili, Luganda and other local languages.</li><li>Access available earning opportunities.</li><li>Create an account to access eligible payment and withdrawal features.</li></ul><div class="v-modal-actions"><a class="btn btn-gold" href="' + REG + '" target="_blank" rel="noopener noreferrer">Create an Account</a><button class="btn btn-ghost" type="button" data-maybe-later>Maybe Later</button></div>';
    var regModal = document.createElement("div");
    regModal.className = "v-modal";
    regModal.hidden = true;
    var panel = document.createElement("div");
    panel.className = "v-modal-card";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "reg-title");
    panel.appendChild(regCard);
    regModal.appendChild(panel);
    document.body.appendChild(regModal);
    regCard.querySelector("[data-maybe-later]").addEventListener("click", function () { regModal.hidden = true; });
    compose.querySelector("[data-chat-form]").addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending || replyPhase) return;
      var input = compose.querySelector("[data-chat-input]");
      var text = input.value.replace(/\s+/g, " ").trim();
      if (!text) return;
      if (remaining() <= 0) {
        regModal.hidden = false;
        return;
      }
      sending = true;
      var sendBtn = compose.querySelector("[data-chat-send]");
      sendBtn.disabled = true;
      fetch(QUOTA_URL, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, country: session.code, language: session.language || "English" })
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      }).then(function (result) {
        if (result.status === 403 || (result.data && result.data.limit)) {
          if (result.data) applyQuota(result.data);
          regModal.hidden = false;
          return;
        }
        var savedText = result.data && result.data.messages && result.data.messages.length ? result.data.messages[result.data.messages.length - 1].text : "";
        if (!result.ok || savedText !== text) {
          if (result.data) applyQuota(result.data);
          compose.querySelector("[data-chat-count]").textContent = "Message was not sent.";
          return;
        }
        if (result.data) applyQuota(result.data);
        input.value = "";
        input.readOnly = true;
        input.blur();
        paintCount();
        stageReply("answer");
      }).catch(function () {
        var local = readMessages();
        if (local.messages.length >= FREE_LIMIT) {
          regModal.hidden = false;
          return;
        }
        local.messages.push({ text: text, country: session.code, language: session.language || "English" });
        try { localStorage.setItem(MESSAGE_KEY, JSON.stringify(local)); } catch (e) {}
        serverUsed = local.messages.length;
        input.value = "";
        input.readOnly = true;
        input.blur();
        paintCount();
        stageReply("answer");
      }).then(function () {
        if (!replyPhase) releaseSend();
      });
    });
    paintLanguages();
    paintOwn();
    paintCount();
    if (!greetingShown) stageReply("greeting");
    var answerBox = compose.querySelector("[data-chat-input]");
    if (answerBox) {
      answerBox.readOnly = true;
      answerBox.addEventListener("pointerdown", function () { answerBox.readOnly = false; });
      answerBox.blur();
    }
    fetch(QUOTA_URL, { method: "GET", credentials: "same-origin", cache: "no-store" })
      .then(function (res) { return res.json(); })
      .then(applyQuota)
      .catch(function () {});
  }

  function initChatGate() {
    if (document.querySelector("[data-country-page]")) return initCountryPage();
    if (document.querySelector("[data-free-chat]")) return initFreeChat();
    var root = document.querySelector("[data-live-chat]");
    if (!root) return;
    if (!window.VUMBELA_COUNTRIES) {
      var loader = document.createElement("script");
      loader.src = "/assets/countries.js";
      loader.onload = function () { initChatGate(); };
      document.head.appendChild(loader);
      return;
    }
    var start = root.querySelector("[data-start-chat]");
    if (!start) return;
    var FREE_LIMIT = 3;
    var SESSION_KEY = "vumbela.chat.session";
    var MESSAGE_KEY = "vumbela.chat.messages";
    var QUOTA_URL = "/api/chat-quota/";
    var localFlags = { US: 1, CA: 1, DE: 1, GB: 1, AU: 1, FR: 1, NL: 1, SE: 1, NO: 1, IT: 1, UG: 1, KE: 1, TZ: 1, RW: 1, BI: 1, SS: 1, SO: 1, CD: 1, ET: 1, ER: 1, DJ: 1, ZM: 1, BW: 1, NG: 1, GH: 1, CM: 1 };
    var sending = false;
    var serverUsed = 0;
    var suggested = null;
    var body = root.querySelector(".lgc-body");
    var compose = document.createElement("div");
    compose.className = "lgc-compose";
    compose.hidden = true;
    compose.innerHTML = '<p class="lgc-compose-meta"><span data-chat-place></span><button type="button" data-change-country>Change country</button></p><p class="lgc-lang-label">Language to teach or practise</p><div class="lgc-langs" data-chat-langs></div><div class="lgc-own" data-own-feed></div><form data-chat-form><label>Your message<textarea data-chat-input maxlength="500" required></textarea></label><p class="lgc-count" data-chat-count role="status"></p><button class="btn btn-gold" type="submit" data-chat-send>Send</button></form>';
    body.insertBefore(compose, start);

    function flagEmoji(code) {
      if (!code || code.length !== 2) return "";
      return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
    }

    function readSession() {
      try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
    }

    function writeSession(value) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(value));
    }

    function readMessages() {
      try {
        var data = JSON.parse(localStorage.getItem(MESSAGE_KEY) || "");
        if (!data || !Array.isArray(data.messages)) return { messages: [] };
        return data;
      } catch (e) {
        return { messages: [] };
      }
    }

    function usedCount() {
      return Math.max(readMessages().messages.length, serverUsed);
    }

    function remaining() {
      return Math.max(0, FREE_LIMIT - usedCount());
    }

    function applyQuota(data) {
      if (!data || !Array.isArray(data.messages)) return;
      var incoming = data.messages.filter(function (item) { return item && item.text; }).slice(0, FREE_LIMIT);
      var local = readMessages();
      if (incoming.length >= local.messages.length) {
        try { localStorage.setItem(MESSAGE_KEY, JSON.stringify({ messages: incoming })); } catch (e) {}
      }
      serverUsed = Math.max(typeof data.used === "number" ? data.used : incoming.length, readMessages().messages.length);
      paintOwn();
      paintCount();
    }

    function loadQuota() {
      return fetch(QUOTA_URL, { method: "GET", credentials: "same-origin", cache: "no-store" })
        .then(function (res) {
          return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; }).catch(function () { return { ok: false, status: res.status, data: null }; });
        })
        .then(function (result) {
          if (result.data) applyQuota(result.data);
          return result;
        })
        .catch(function () { return null; });
    }

    function countLabel() {
      var left = remaining();
      return left === 1 ? "1 free message remaining." : left + " free messages remaining.";
    }

    function paintCount() {
      if (compose.hidden) return;
      var el = compose.querySelector("[data-chat-count]");
      if (el) el.textContent = countLabel();
    }

    function paintOwn() {
      var feed = compose.querySelector("[data-own-feed]");
      feed.innerHTML = "";
      readMessages().messages.forEach(function (item) {
        var row = document.createElement("article");
        row.className = "lgc-row";
        var avatar = document.createElement("div");
        avatar.className = "lgc-avatar lgc-avatar-sm";
        var letter = document.createElement("span");
        letter.className = "lgc-letter";
        letter.textContent = "Y";
        avatar.appendChild(letter);
        var copy = document.createElement("div");
        var who = document.createElement("p");
        who.className = "lgc-who";
        var strong = document.createElement("strong");
        strong.textContent = "You";
        who.appendChild(strong);
        var flag = document.createElement("img");
        flag.className = "lgc-flag";
        flag.alt = "";
        flag.width = 18;
        flag.height = 12;
        if (localFlags[item.country]) {
          flag.src = "/assets/flags/" + item.country.toLowerCase() + ".svg";
          who.appendChild(flag);
        } else if (item.country) {
          var emoji = document.createElement("span");
          emoji.className = "lgc-flag-emoji";
          emoji.textContent = flagEmoji(item.country);
          who.appendChild(emoji);
        }
        var online = document.createElement("span");
        online.className = "lgc-online";
        online.setAttribute("aria-label", "Online");
        who.appendChild(online);
        var msg = document.createElement("p");
        msg.className = "lgc-msg";
        msg.textContent = item.text;
        copy.appendChild(who);
        copy.appendChild(msg);
        row.appendChild(avatar);
        row.appendChild(copy);
        feed.appendChild(row);
      });
    }

    function paintLanguages(session) {
      var wrap = compose.querySelector("[data-chat-langs]");
      wrap.innerHTML = "";
      var country = window.VUMBELA_COUNTRIES.filter(function (row) { return row[0] === session.code; })[0];
      var languages = country ? country.slice(2) : ["English"];
      if (languages.indexOf(session.language) === -1) session.language = languages[0];
      languages.forEach(function (language) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = language;
        if (language === session.language) btn.className = "is-on";
        btn.addEventListener("click", function () {
          session.language = language;
          writeSession(session);
          paintLanguages(session);
        });
        wrap.appendChild(btn);
      });
      compose.querySelector("[data-chat-place]").textContent = session.name;
    }

    function openChat(session) {
      writeSession(session);
      compose.hidden = false;
      paintLanguages(session);
      paintOwn();
      paintCount();
    }

    function dialog(card) {
      var modal = document.createElement("div");
      modal.className = "v-modal";
      modal.hidden = true;
      var panel = document.createElement("div");
      panel.className = "v-modal-card";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.appendChild(card);
      modal.appendChild(panel);
      document.body.appendChild(modal);
      return modal;
    }

    var countryCard = document.createElement("div");
    countryCard.innerHTML = '<h2 id="country-title">Which country are you from?</h2><p class="muted v-country-note" data-country-suggest>Choose your country to continue.</p><input class="v-search" type="search" data-country-search placeholder="Search countries" aria-label="Search countries"><ul class="v-country-list" data-country-list></ul><p class="muted" data-country-empty hidden>No country matches that search.</p><button class="btn btn-gold" type="button" data-country-continue disabled>Continue</button>';
    var countryModal = dialog(countryCard);
    countryCard.querySelector("h2").id = "country-title";
    countryModal.querySelector("[role=dialog]").setAttribute("aria-labelledby", "country-title");
    var list = countryCard.querySelector("[data-country-list]");
    var search = countryCard.querySelector("[data-country-search]");
    var empty = countryCard.querySelector("[data-country-empty]");
    var continueBtn = countryCard.querySelector("[data-country-continue]");
    var picked = null;

    function countryButton(row) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("role", "option");
      var flag = document.createElement("span");
      flag.className = "v-flag";
      flag.setAttribute("aria-hidden", "true");
      if (localFlags[row[0]]) {
        var img = document.createElement("img");
        img.src = "/assets/flags/" + row[0].toLowerCase() + ".svg";
        img.alt = "";
        img.width = 20;
        img.height = 14;
        flag.appendChild(img);
      } else {
        flag.textContent = flagEmoji(row[0]);
      }
      var name = document.createElement("span");
      name.textContent = row[1];
      btn.appendChild(flag);
      btn.appendChild(name);
      if (suggested && suggested.code === row[0] && !search.value.trim()) {
        var hint = document.createElement("span");
        hint.className = "v-suggest";
        hint.textContent = "Suggested";
        btn.appendChild(hint);
      }
      btn.addEventListener("click", function () {
        picked = { code: row[0], name: row[1], language: practiceLanguage(row) };
        list.querySelectorAll("button").forEach(function (el) { el.setAttribute("aria-selected", el === btn ? "true" : "false"); });
        continueBtn.disabled = false;
      });
      return btn;
    }

    function countryByCode(code) {
      for (var i = 0; i < window.VUMBELA_COUNTRIES.length; i++) {
        if (window.VUMBELA_COUNTRIES[i][0] === code) return window.VUMBELA_COUNTRIES[i];
      }
      return null;
    }

    function renderCountries() {
      var q = search.value.trim().toLowerCase();
      list.innerHTML = "";
      var shown = 0;
      var rows = window.VUMBELA_COUNTRIES.filter(function (row) {
        if (!q) return true;
        return row[1].toLowerCase().indexOf(q) !== -1 || row[0].toLowerCase().indexOf(q) !== -1;
      });
      if (!q && suggested) {
        rows = rows.filter(function (row) { return row[0] !== suggested.code; });
        var top = countryByCode(suggested.code);
        if (top) rows.unshift(top);
      }
      rows.forEach(function (row) {
        var li = document.createElement("li");
        var btn = countryButton(row);
        if (picked && picked.code === row[0]) btn.setAttribute("aria-selected", "true");
        li.appendChild(btn);
        list.appendChild(li);
        shown += 1;
      });
      empty.hidden = shown !== 0;
      if (!shown) continueBtn.disabled = true;
    }

    function suggestCountry(code) {
      var row = countryByCode(code);
      if (!row) return;
      suggested = { code: row[0], name: row[1], language: practiceLanguage(row) };
      var note = countryCard.querySelector("[data-country-suggest]");
      if (note) note.textContent = "Suggested country: " + suggested.name + ". You can choose a different country.";
      if (!picked) {
        picked = { code: suggested.code, name: suggested.name, language: suggested.language };
        continueBtn.disabled = false;
      }
      renderCountries();
    }

    function detectCountry() {
      var zones = {
        "Africa/Kampala": "UG", "Africa/Nairobi": "KE", "Africa/Dar_es_Salaam": "TZ", "Africa/Lagos": "NG", "Africa/Johannesburg": "ZA",
        "Africa/Kigali": "RW", "Africa/Bujumbura": "BI", "Africa/Addis_Ababa": "ET", "Africa/Accra": "GH", "Africa/Mogadishu": "SO",
        "Africa/Juba": "SS", "Africa/Lusaka": "ZM", "Africa/Harare": "ZW", "Africa/Maputo": "MZ", "Africa/Blantyre": "MW",
        "Africa/Gaborone": "BW", "Africa/Windhoek": "NA", "Africa/Cairo": "EG", "Africa/Casablanca": "MA", "Africa/Algiers": "DZ",
        "Africa/Tunis": "TN", "Africa/Tripoli": "LY", "Africa/Khartoum": "SD", "Africa/Dakar": "SN", "Africa/Abidjan": "CI",
        "Africa/Douala": "CM", "Africa/Kinshasa": "CD", "Africa/Lubumbashi": "CD", "Africa/Luanda": "AO", "Africa/Bamako": "ML",
        "Africa/Conakry": "GN", "Africa/Freetown": "SL", "Africa/Monrovia": "LR", "Africa/Niamey": "NE", "Africa/Ndjamena": "TD",
        "Africa/Bangui": "CF", "Africa/Libreville": "GA", "Africa/Brazzaville": "CG", "Africa/Malabo": "GQ", "Africa/Porto-Novo": "BJ",
        "Africa/Lome": "TG", "Africa/Ouagadougou": "BF", "Africa/Nouakchott": "MR", "Africa/Banjul": "GM", "Africa/Bissau": "GW",
        "Africa/Asmara": "ER", "Africa/Djibouti": "DJ", "Africa/Maseru": "LS", "Africa/Mbabane": "SZ", "Africa/Kigali": "RW",
        "Europe/London": "GB", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Rome": "IT", "Europe/Amsterdam": "NL",
        "Europe/Stockholm": "SE", "Europe/Oslo": "NO", "Europe/Madrid": "ES", "Europe/Lisbon": "PT", "Europe/Brussels": "BE",
        "Europe/Dublin": "IE", "Europe/Zurich": "CH", "Europe/Vienna": "AT", "Europe/Warsaw": "PL", "Europe/Athens": "GR",
        "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US",
        "America/Toronto": "CA", "America/Vancouver": "CA", "America/Winnipeg": "CA", "America/Halifax": "CA",
        "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Perth": "AU", "Australia/Brisbane": "AU",
        "Asia/Kolkata": "IN", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Asia/Tokyo": "JP", "Asia/Shanghai": "CN",
        "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Singapore": "SG", "Pacific/Auckland": "NZ"
      };
      var code = "";
      try { code = zones[Intl.DateTimeFormat().resolvedOptions().timeZone] || ""; } catch (e) { code = ""; }
      if (!code) {
        var match = /-([A-Za-z]{2})\b/.exec(navigator.language || "");
        if (match) code = match[1].toUpperCase();
      }
      suggestCountry(code);
    }

    search.addEventListener("input", function () {
      picked = null;
      continueBtn.disabled = true;
      renderCountries();
    });
    renderCountries();

    function showCountry() {
      if (!picked && suggested) {
        picked = { code: suggested.code, name: suggested.name, language: suggested.language };
        continueBtn.disabled = false;
      }
      renderCountries();
      countryModal.hidden = false;
      var selected = list.querySelector('[aria-selected="true"]');
      if (selected && selected.scrollIntoView) selected.scrollIntoView({ block: "nearest" });
      search.focus();
    }

    continueBtn.addEventListener("click", function () {
      if (!picked) return;
      countryModal.hidden = true;
      openChat(picked);
    });

    var regCard = document.createElement("div");
    regCard.innerHTML = '<h2 id="reg-title">Enjoying your conversation? 😊</h2><p class="lede">You\'ve used your 3 free messages!</p><p>Create your free account to continue chatting with people worldwide, connect with new friends and access earning opportunities.</p><ul class="v-benefits"><li>Continue chatting according to your account access.</li><li>Connect with people around the world.</li><li>Teach foreigners Swahili, Luganda and other local languages.</li><li>Access available earning opportunities.</li><li>Create an account to access eligible payment and withdrawal features.</li></ul><div class="v-modal-actions"><a class="btn btn-gold" href="' + REG + '" target="_blank" rel="noopener noreferrer">Create an Account</a><button class="btn btn-ghost" type="button" data-maybe-later>Maybe Later</button></div>';
    var regModal = dialog(regCard);
    regModal.querySelector("[role=dialog]").setAttribute("aria-labelledby", "reg-title");
    regCard.querySelector("[data-maybe-later]").addEventListener("click", function () { regModal.hidden = true; });

    function showRegister() {
      regModal.hidden = false;
    }

    compose.querySelector("[data-change-country]").addEventListener("click", function () {
      var session = readSession();
      picked = session && session.code ? { code: session.code, name: session.name, language: session.language || "English" } : null;
      continueBtn.disabled = !picked;
      search.value = "";
      showCountry();
    });

    compose.querySelector("[data-chat-form]").addEventListener("submit", function (event) {
      event.preventDefault();
      if (sending) return;
      var input = compose.querySelector("[data-chat-input]");
      var text = input.value.replace(/\s+/g, " ").trim();
      if (!text) return;
      if (remaining() <= 0) {
        showRegister();
        return;
      }
      var session = readSession();
      if (!session) {
        showCountry();
        return;
      }
      sending = true;
      var sendBtn = compose.querySelector("[data-chat-send]");
      sendBtn.disabled = true;
      fetch(QUOTA_URL, {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text, country: session.code, language: session.language || "English" })
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, status: res.status, data: data }; });
      }).then(function (result) {
        if (result.data) applyQuota(result.data);
        if (result.status === 403 || (result.data && result.data.limit)) {
          showRegister();
          return;
        }
        var savedText = result.data && result.data.messages && result.data.messages.length ? result.data.messages[result.data.messages.length - 1].text : "";
        if (!result.ok || savedText !== text) {
          compose.querySelector("[data-chat-count]").textContent = "Message was not sent.";
          return;
        }
        input.value = "";
        paintOwn();
        paintCount();
      }).catch(function () {
        compose.querySelector("[data-chat-count]").textContent = "Message was not sent.";
      }).then(function () {
        sending = false;
        sendBtn.disabled = false;
      });
    });

    start.addEventListener("click", function () {
      var session = readSession();
      if (session && session.code && session.name) openChat(session);
      else showCountry();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!countryModal.hidden) countryModal.hidden = true;
      if (!regModal.hidden) regModal.hidden = true;
    });

    detectCountry();
    loadQuota();
    window.addEventListener("storage", function (event) {
      if (event.key !== MESSAGE_KEY) return;
      serverUsed = Math.max(serverUsed, readMessages().messages.length);
      paintOwn();
      paintCount();
    });
  }
})();
