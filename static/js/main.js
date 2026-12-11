(function () {
  "use strict";

  /* ---------- Demo video chapters ---------- */
  var video = document.getElementById("demo-video");
  var chapterButtons = Array.prototype.slice.call(document.querySelectorAll("#chapters button"));

  function seek(t) {
    if (!video) return;
    var go = function () {
      video.currentTime = t;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    if (video.readyState >= 1) go();
    else {
      video.addEventListener("loadedmetadata", go, { once: true });
      video.load();
    }
  }

  chapterButtons.forEach(function (b) {
    b.addEventListener("click", function () { seek(parseFloat(b.dataset.t)); });
  });

  document.querySelectorAll(".watch").forEach(function (b) {
    b.addEventListener("click", function () {
      document.getElementById("demo").scrollIntoView({ block: "start" });
      seek(parseFloat(b.dataset.t));
    });
  });

  if (video) {
    video.addEventListener("timeupdate", function () {
      var t = video.currentTime, current = null;
      chapterButtons.forEach(function (b) {
        if (parseFloat(b.dataset.t) <= t + 0.25) current = b;
      });
      chapterButtons.forEach(function (b) { b.classList.toggle("active", b === current); });
    });
  }

  /* ---------- Schedule bars ---------- */
  function buildTrack(name, spec, end) {
    var track = document.createElement("div");
    track.className = "track";
    var label = document.createElement("span");
    label.className = "track-name";
    label.textContent = name;
    var bar = document.createElement("div");
    bar.className = "track-bar";
    var parts = [];
    spec.split(";").forEach(function (s) {
      var f = s.split(","), a = parseFloat(f[0]), b = parseFloat(f[1]), id = f[2];
      var seg = document.createElement("span");
      seg.className = "seg " + id;
      seg.style.left = (a / end * 100) + "%";
      seg.style.width = ((b - a) / end * 100) + "%";
      if ((b - a) / end > 0.09) seg.textContent = id.toUpperCase();
      bar.appendChild(seg);
      parts.push("identity " + id.toUpperCase() + " from " + a + " to " + b + " seconds");
    });
    bar.setAttribute("role", "img");
    bar.setAttribute("aria-label", name + " schedule: " + parts.join(", "));
    track.appendChild(label);
    track.appendChild(bar);
    return track;
  }

  document.querySelectorAll(".schedule").forEach(function (el) {
    var end = parseFloat(el.dataset.end);
    el.appendChild(buildTrack("Video", el.dataset.video, end));
    el.appendChild(buildTrack("Audio", el.dataset.audio, end));
    var axis = document.createElement("div");
    axis.className = "axis";
    axis.innerHTML = "<span>0 s</span><span>" + end.toFixed(1) + " s</span>";
    el.appendChild(axis);
  });

  /* ---------- Main results table ---------- */
  // Columns: [label, higherIsBetter]
  var columns = [
    ["ID-Sim", true], ["ID-Cons", true], ["AES-V", true],
    ["T-Sim", true], ["T-Margin", true], ["AES-A", true],
    ["Pair-Acc", true], ["LSE-C", true], ["LSE-D", false],
    ["TA", true], ["CLAP", true], ["WER", false]
  ];
  var groups = [["Visual", 3], ["Audio", 3], ["AV sync", 3], ["Text control", 3]];
  var rows = [
    { section: "Cascaded audio-video pipelines (video model + RAV2AV)" },
    { name: "Phantom",                  v: [0.68, 0.63, 0.48, 0.78, 0.21, 7.03, 0.46, 1.60, 11.52, 14.80, 0.43, 0.24] },
    { name: "Kaleido",                  v: [0.68, 0.61, 0.46, 0.81, 0.21, 7.00, 0.46, 1.75, 11.33, 15.97, 0.42, 0.40] },
    { name: "OmniWeaving",              v: [0.67, 0.62, 0.42, 0.80, 0.22, 7.01, 0.48, 1.70, 10.98, 15.55, 0.41, 0.27] },
    { name: "MultiShotMaster",          v: [0.60, 0.67, 0.47, 0.81, 0.22, 7.06, 0.48, 1.86, 11.99, 18.73, 0.42, 0.23] },
    { name: "EchoShot",                 v: [0.57, 0.66, 0.49, 0.81, 0.22, 7.03, 0.45, 1.87, 11.42, 19.67, 0.42, 0.26] },
    { section: "Closed-source models" },
    { name: "Kling 3.0",                v: [0.72, 0.60, 0.47, 0.73, 0.23, 6.84, 0.66, 3.68, 9.49, 16.93, 0.44, 0.12] },
    { name: "Seedance 2.0",             v: [0.74, 0.67, 0.48, 0.84, 0.25, 7.14, 0.82, 3.78, 9.97, 19.45, 0.42, 0.14] },
    { name: "HappyHorse 1.0",           v: [0.71, 0.57, 0.54, null, null, 6.89, 0.71, 3.66, 10.28, 19.27, 0.41, 0.11] },
    { section: "Joint audio-video models" },
    { name: "LTX-2.3 + IC",             v: [0.63, 0.60, 0.48, 0.79, 0.14, 7.03, 0.49, 3.09, 10.34, 19.32, 0.43, 0.14] },
    { name: "ID-LoRA",                  v: [0.64, 0.65, 0.47, 0.80, 0.08, 6.52, 0.32, 3.17, 9.91, 12.70, 0.43, 0.17] },
    { name: "DreamID-Omni",             v: [0.66, 0.65, 0.49, 0.72, 0.06, 5.11, 0.52, 2.40, 10.43, 17.10, 0.36, 0.12] },
    { name: "OmniShots (ours)",         v: [0.76, 0.68, 0.49, 0.85, 0.26, 7.09, 0.86, 3.78, 9.41, 19.75, 0.45, 0.10], ours: true }
  ];

  var table = document.getElementById("main-table");
  if (table) {
    var best = columns.map(function (c, i) {
      var vals = rows.filter(function (r) { return r.v && r.v[i] !== null; }).map(function (r) { return r.v[i]; });
      return c[1] ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
    });
    var html = "<thead><tr class=\"groups\"><th></th>";
    groups.forEach(function (g) { html += "<th class=\"sep\" colspan=\"" + g[1] + "\">" + g[0] + "</th>"; });
    html += "</tr><tr><th>Method</th>";
    columns.forEach(function (c, i) {
      html += "<th" + (i % 3 === 0 ? " class=\"sep\"" : "") + ">" + c[0] + " " + (c[1] ? "↑" : "↓") + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      if (r.section) {
        html += "<tr class=\"section\"><th colspan=\"" + (columns.length + 1) + "\">" + r.section + "</th></tr>";
        return;
      }
      html += "<tr" + (r.ours ? " class=\"ours\"" : "") + "><th>" + r.name + "</th>";
      r.v.forEach(function (x, i) {
        var s = x === null ? "–" : x.toFixed(2);
        if (x !== null && x === best[i]) s = "<b>" + s + "</b>";
        html += "<td" + (i % 3 === 0 ? " class=\"sep\"" : "") + ">" + s + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody>";
    table.insertAdjacentHTML("beforeend", html);
  }

  /* ---------- Ablation tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabs [role=tab]"));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t, false); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") selectTab(tabs[(i + 1) % tabs.length], true);
      else if (e.key === "ArrowLeft") selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- BibTeX copy ---------- */
  var copy = document.getElementById("copy-bibtex");
  if (copy) {
    copy.addEventListener("click", function () {
      var text = document.getElementById("bibtex-code").textContent;
      var done = function () {
        copy.textContent = "Copied";
        setTimeout(function () { copy.textContent = "Copy"; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (err) {}
        document.body.removeChild(ta);
      }
    });
  }
})();
