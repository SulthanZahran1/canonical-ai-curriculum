(() => {
  "use strict";

  const shell = document.getElementById("deckShell");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const counterEl = document.getElementById("slideCounter");
  const sectionTrack = document.getElementById("sectionTrack");
  const progressFill = document.getElementById("progressFill");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnNotes = document.getElementById("btnNotes");
  const btnCloseNotes = document.getElementById("btnCloseNotes");
  const notesDrawer = document.getElementById("notesDrawer");
  const notesBody = document.getElementById("notesBody");
  const btnOverview = document.getElementById("btnOverview");
  const btnCloseOverview = document.getElementById("btnCloseOverview");
  const overviewModal = document.getElementById("overviewModal");
  const overviewGrid = document.getElementById("overviewGrid");
  const btnFull = document.getElementById("btnFull");

  const speakerNotes = [
    "Introduce the repository in one breath: five pillars of production AI systems, twenty focused lessons, five small Python labs with zero external dependencies, and a strict Socratic tutor to check understanding.",
    "Contrast short summary videos with real primary sources. A 3.8-hour video track gives you vocabulary, whereas MIT 6.5840 (120 to 200 hours), CMU 15-445 (100 hours), and Stanford CS336 (19 lectures, 5 assignments) build instincts you keep under production load.",
    "State the operating rule: read one primary source, build one mechanism, and explain it back without notes. Keep the loop tight so reading never outruns verification.",
    "Show all five pillars in one vertical stack and stress the warning from orientation: pick one pillar first instead of trying to study all five at once.",
    "Walk through Pillar 1 (Systems). Point to the fan-out table: a 1% slow shard looks harmless on one server, yet waiting on 100 shards turns a rare hiccup into a 63.4% failure rate for median latency.",
    "Walk through Pillar 2 (Inference). Prefill runs as dense matrix math and is compute-bound; decode generates one token at a time and is memory-bandwidth-bound. The KV cache lab makes the 1 GiB per 8,192-token sequence and 4.78 ms H100 floor concrete.",
    "Walk through Pillar 3 (Research). Stanford CS336 strips away pretrained wrappers. Start with deterministic byte-pair encoding in Lab 03 so you see how merge order shapes sequence length before building a transformer.",
    "Walk through Pillar 4 (AI Engineering). Retrieval fails quietly unless you measure it. Lab 04 pits BM25 against naive keyword counts using Recall@k, MRR, and nDCG@k so changes are judged by numbers instead of intuition.",
    "Walk through Pillar 5 (Math). Matrix calculus and probability stop feeling abstract when you hand-write backpropagation for a tiny tanh MLP and check every derivative against central finite differences to 1e-6 relative error.",
    "Explain the Socratic loop in tutor/tutor.py: diagnostic placement with no teaching, one question per turn, evidence across independent checks before raising a level, and spaced reviews that drop your level on a miss.",
    "Show what a realistic 6 to 8 hour week looks like: two hours reading a primary source, three hours building, one hour predicting and checking edge cases, and one hour explaining back or reviewing.",
    "Define completion concretely: level 4 out of 5 in the tutor, a passing runnable lab, an unprompted teach-back, and one larger capstone tied to a university assignment.",
    "Set honest boundaries. This is not a bootcamp, not a replacement for the university courses, requires no GPU, and issues no certificate. Working code and clear explanations are the only proof.",
    "Close with the three commands to start right now: clone the repository, run make test, and launch make tutor. Point listeners to labs.zahranm.dev/curriculum/."
  ];

  let current = 0;

  function renderNotes() {
    const slide = slides[current];
    const title = slide.dataset.title || `Slide ${current + 1}`;
    const note = speakerNotes[current] || "";
    notesBody.innerHTML =
      `<div class="notes-meta">Slide ${current + 1} / ${slides.length} - ${title}</div>` +
      `<p style="margin:0;">${note}</p>`;
  }

  function renderOverview() {
    overviewGrid.innerHTML = slides
      .map((slide, idx) => {
        const title = slide.dataset.title || `Slide ${idx + 1}`;
        const sec = slide.dataset.section || "";
        const activeClass = idx === current ? " is-current" : "";
        return (
          `<button class="overview-card${activeClass}" type="button" data-jump="${idx}">` +
          `<span class="overview-card-num">${String(idx + 1).padStart(2, "0")} / ${sec}</span>` +
          `<span class="overview-card-title">${title}</span>` +
          `</button>`
        );
      })
      .join("");

    overviewGrid.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goTo(Number(btn.dataset.jump));
        toggleOverview(false);
      });
    });
  }

  function goTo(index) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((s, i) => s.classList.toggle("is-active", i === clamped));
    current = clamped;

    const active = slides[current];
    shell.dataset.theme = active.dataset.theme || "light";
    sectionTrack.textContent = active.dataset.section || "";
    counterEl.textContent = `${current + 1} / ${slides.length}`;
    progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;
    btnPrev.disabled = current === 0;
    btnNext.textContent = current === slides.length - 1 ? "Restart" : "Next";

    if (window.location.hash !== `#slide-${current + 1}`) {
      history.replaceState(null, "", `#slide-${current + 1}`);
    }
    renderNotes();
    renderOverview();
  }

  function toggleNotes(force) {
    const open = typeof force === "boolean" ? force : !notesDrawer.classList.contains("is-open");
    notesDrawer.classList.toggle("is-open", open);
    btnNotes.setAttribute("aria-pressed", String(open));
  }

  function toggleOverview(force) {
    const open = typeof force === "boolean" ? force : !overviewModal.classList.contains("is-open");
    overviewModal.classList.toggle("is-open", open);
    btnOverview.setAttribute("aria-pressed", String(open));
  }

  btnPrev.addEventListener("click", () => goTo(current - 1));
  btnNext.addEventListener("click", () => {
    if (current === slides.length - 1) goTo(0);
    else goTo(current + 1);
  });
  btnNotes.addEventListener("click", () => toggleNotes());
  btnCloseNotes.addEventListener("click", () => toggleNotes(false));
  btnOverview.addEventListener("click", () => toggleOverview());
  btnCloseOverview.addEventListener("click", () => toggleOverview(false));
  btnFull.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      if (current < slides.length - 1) goTo(current + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(slides.length - 1);
    } else if (e.key.toLowerCase() === "n") {
      toggleNotes();
    } else if (e.key.toLowerCase() === "g") {
      toggleOverview();
    } else if (e.key.toLowerCase() === "f") {
      btnFull.click();
    } else if (e.key === "Escape") {
      toggleOverview(false);
      toggleNotes(false);
    }
  });

  const match = window.location.hash.match(/^#slide-(\d+)$/);
  goTo(match ? Number(match[1]) - 1 : 0);
})();
