
(() => {
  "use strict";

  // ==========================================
  // SLIDE FILES
  // ==========================================

  const slideFiles = [
    "slides/01-title-slide.html",
    "slides/02-iqac-composition.html",
    "slides/03-what-we-planned.html",
    "slides/05-policies-and-initiatives.html",
    "slides/06-previous-semester-findings.html",
    "slides/07-next-semester-plan.html",
    "slides/08-way-forward.html"
  ];

  // Folder (relative to index.html) that holds all card document folders.
  // "" means the project root. Example: "documents" -> documents/dqac/
  const DOCUMENTS_BASE_PATH = "";

  const deck = document.getElementById("deck");
  const slidesContainer = document.getElementById("slides-container");
  const previousButton = document.getElementById("prev");
  const nextButton = document.getElementById("next");
  const counter = document.getElementById("counter");
  const progressBar = document.getElementById("progress");

  let slides = [];
  let currentSlideIndex = 0;
  let touchStartX = null;


  // ==========================================
  // MODAL HELPERS
  // ==========================================

  function openModal(id) {
    const modal = document.getElementById(id);

    if (!modal) {
      console.error("Modal not found:", id);
      return;
    }

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }


  function closeModal(id) {
    const modal = document.getElementById(id);

    if (!modal) return;

    modal.style.display = "none";

    // Stop PDF loading when closing document viewers.
    const pdfFrames = {
      policyModal: "policyFrame",
      monthlyViewerModal: "monthlyFrame",
      preSemesterPdfModal: "preSemesterPdfFrame"
    };

    if (pdfFrames[id]) {
      const frame = document.getElementById(pdfFrames[id]);

      if (frame) {
        frame.src = "about:blank";
      }
    }

    // Stop any playing evidence videos.
    if (id === "drugModal") {
      document.querySelectorAll("#drugEvidencePanel video")
        .forEach(video => video.pause());
    }

    if (id === "docsModal") {
      resetDocsViewer();
    }

    document.body.style.overflow = "";
  }


  function closeAllModals() {
    [
      "policyModal",
      "monthlyModal",
      "monthlyViewerModal",
      "drugModal",
      "preSemesterReportsModal",
      "preSemesterPdfModal",
      "docsModal"
    ].forEach(closeModal);
  }


  function isAnyModalOpen() {
    return [
      "policyModal",
      "monthlyModal",
      "monthlyViewerModal",
      "drugModal",
      "preSemesterReportsModal",
      "preSemesterPdfModal",
      "docsModal"
    ].some(id => {
      const modal = document.getElementById(id);
      return modal && modal.style.display === "flex";
    });
  }


  // ==========================================
  // POLICY PDF VIEWER
  // ==========================================

  function openPolicy(pdfPath, policyName) {

    const frame = document.getElementById("policyFrame");
    const title = document.getElementById("policyTitle");
    const newTab = document.getElementById("policyOpenNewTab");

    if (!frame || !title || !newTab) {
      console.error("Policy viewer elements not found.");
      return;
    }

    title.textContent = policyName;
    frame.src = pdfPath;
    newTab.href = pdfPath;

    openModal("policyModal");
  }


  // ==========================================
  // MONTHLY PROGRESS REPORTS
  // ==========================================

  function openMonthlyReports() {
    openModal("monthlyModal");
  }


  function openMonthlyReport(month) {

    const pdfPath =
      `initiatives/monthly-progress/${month}.pdf`;

    const frame = document.getElementById("monthlyFrame");
    const title = document.getElementById("monthlyViewerTitle");
    const newTab = document.getElementById("monthlyOpenNewTab");

    if (!frame || !title || !newTab) {
      console.error("Monthly report viewer not found.");
      return;
    }

    title.textContent = `${month} – Departmental Monthly Progress Report`;

    frame.src = pdfPath;
    newTab.href = pdfPath;

    closeModal("monthlyModal");
    openModal("monthlyViewerModal");
  }


  // ==========================================
  // DRUG OF THE WEEK
  // ==========================================

  function openDrugOfWeek() {

    openModal("drugModal");

    showDrugTab("report");
  }


  function showDrugTab(tabName) {

    const reportPanel = document.getElementById("drugReportPanel");
    const evidencePanel = document.getElementById("drugEvidencePanel");

    if (!reportPanel || !evidencePanel) return;

    const tabs = document.querySelectorAll(".drug-tab");

    tabs.forEach(tab => {
      tab.classList.toggle(
        "active",
        tab.dataset.drugTab === tabName
      );
    });

    reportPanel.style.display =
      tabName === "report" ? "block" : "none";

    evidencePanel.style.display =
      tabName === "evidence" ? "block" : "none";
  }


  // ==========================================
  // PRE-SEMESTER READINESS AUDIT REPORTS
  // ==========================================

  function openPreSemesterReports() {
    openModal("preSemesterReportsModal");
  }


  function openPreSemesterPdf(pdfPath, reportTitle) {

    const frame = document.getElementById("preSemesterPdfFrame");
    const title = document.getElementById("preSemesterPdfTitle");
    const newTab = document.getElementById("preSemesterOpenNewTab");

    if (!frame || !title || !newTab) {
      console.error("Pre-Semester PDF viewer elements not found.");
      return;
    }

    title.textContent = reportTitle;

    frame.src = pdfPath;
    newTab.href = pdfPath;

    closeModal("preSemesterReportsModal");
    openModal("preSemesterPdfModal");
  }


  // ==========================================
  // GENERIC DOCUMENT VIEWER
  // ==========================================
  // Add  data-docs-folder="folder-name"  (and optionally
  // data-docs-title="Heading")  to ANY button or element on ANY slide.
  // Clicking it opens a viewer listing the documents found in that
  // folder (relative to the project root / DOCUMENTS_BASE_PATH).
  // If the folder contains sub-folders, each one becomes a tab.

  const DOC_TYPES = {
    pdf:     ["pdf"],
    word:    ["doc", "docx", "docm", "dot", "dotx", "odt", "rtf"],
    excel:   ["xls", "xlsx", "xlsm", "xlsb", "ods", "csv"],
    slides:  ["ppt", "pptx", "pps", "ppsx", "odp"],
    image:   ["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif", "ico"],
    video:   ["mp4", "webm", "ogv", "mov", "m4v"],
    audio:   ["mp3", "wav", "m4a", "aac", "oga", "ogg", "flac"],
    text:    ["txt", "md", "json", "log", "xml", "yml", "yaml", "ini"],
    archive: ["zip", "rar", "7z"]
  };

  // Formats that can be shown as plain text inside the viewer.
  const TEXT_PREVIEW = [...DOC_TYPES.text, "csv"];

  // Files that are never listed.
  const IGNORED_FILES = new Set(["manifest.json", "thumbs.db", "desktop.ini"]);

  const docCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

  const docs = { modal: null, refs: null, token: 0, state: null, trigger: null };


  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function docKind(ext) {
    for (const [kind, list] of Object.entries(DOC_TYPES)) {
      if (list.includes(ext)) return kind;
    }
    return "file";
  }

  function previewKind(ext) {
    const kind = docKind(ext);
    if (["pdf", "image", "video", "audio"].includes(kind)) return kind;
    return TEXT_PREVIEW.includes(ext) ? "text" : null;
  }

  function isIgnored(name) {
    const lower = name.toLowerCase();
    return lower.startsWith(".") || lower.startsWith("~$") || IGNORED_FILES.has(lower);
  }

  function encodePath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }

  function docsFolderPath(value) {
    const trim = text => String(text || "").trim().replace(/^\/+|\/+$/g, "");
    return [trim(DOCUMENTS_BASE_PATH), trim(value)].filter(Boolean).join("/");
  }

  function makeFile(name, url) {
    const base = name.slice(name.lastIndexOf("/") + 1);
    const dot = base.lastIndexOf(".");
    const ext = dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
    const label = ext ? name.slice(0, -(ext.length + 1)) : name;
    return { name, label, ext, url, kind: docKind(ext) };
  }

  function chipLabel(file) {
    return file.ext ? file.ext.toUpperCase().slice(0, 4) : "FILE";
  }

  function sortByName(list) {
    return list.sort((a, b) => docCollator.compare(a.name, b.name));
  }


  // ----- Reading a folder ------------------------------------------------
  // Browsers cannot list a folder directly, so the page reads the folder
  // listing that a web server produces (python -m http.server, Live Server,
  // Apache, nginx ...). If a host has no listing, a manifest.json inside the
  // folder is used instead (see tools/generate-manifests.py).

  async function readDirectory(dirUrl) {
    const response = await fetch(dirUrl.href, { cache: "no-store" });

    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const type = response.headers.get("content-type") || "";

    if (!type.includes("text/html")) {
      const error = new Error("Not a directory listing");
      error.noListing = true;
      throw error;
    }

    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    const base = new URL(response.url);
    const files = [];
    const dirs = [];
    const seen = new Set();

    page.querySelectorAll("a[href]").forEach(anchor => {
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("?")) return;

      let url;
      try { url = new URL(href, base); } catch { return; }

      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;

      const rest = url.pathname.slice(base.pathname.length);
      const parts = rest.split("/").filter(Boolean);
      if (parts.length !== 1 || seen.has(rest)) return;

      let name;
      try { name = decodeURIComponent(parts[0]); } catch { name = parts[0]; }
      if (isIgnored(name)) return;

      seen.add(rest);

      if (rest.endsWith("/")) {
        dirs.push({ name, url: new URL(url.pathname, base) });
      } else {
        files.push(makeFile(name, url.pathname));
      }
    });

    // An empty page that is not a folder listing (e.g. a server that
    // answers every address with the home page) is not usable.
    const heading = `${page.title} ${page.querySelector("h1, h2")?.textContent || ""}`;

    if (!files.length && !dirs.length && !/index of|directory listing|listing directory/i.test(heading)) {
      const error = new Error("Not a directory listing");
      error.noListing = true;
      throw error;
    }

    return { files: sortByName(files), dirs: sortByName(dirs) };
  }

  async function collectFiles(dirUrl, prefix, depth) {
    const { files, dirs } = await readDirectory(dirUrl);

    let collected = files.map(file => makeFile(prefix + file.name, file.url));

    if (depth < 5) {
      for (const dir of dirs) {
        collected = collected.concat(
          await collectFiles(dir.url, `${prefix}${dir.name}/`, depth + 1).catch(() => [])
        );
      }
    }

    return collected;
  }

  function makeGroups(rootFiles, subGroups) {
    if (!subGroups.length) {
      return { tabbed: false, groups: [{ name: "", sub: false, files: rootFiles }] };
    }

    const groups = [];
    if (rootFiles.length) groups.push({ name: "General", sub: false, files: rootFiles });

    subGroups.forEach(group => groups.push({ name: group.name, sub: true, files: group.files }));

    return { tabbed: true, groups };
  }

  async function readManifest(dirUrl) {
    try {
      const response = await fetch(new URL("manifest.json", dirUrl).href, { cache: "no-store" });
      if (!response.ok) return null;

      const data = await response.json();
      const list = Array.isArray(data) ? data : data && data.files;
      if (!Array.isArray(list)) return null;

      const rootFiles = [];
      const subFolders = new Map();

      list.filter(path => typeof path === "string").forEach(path => {
        const parts = path.split("/").filter(Boolean);
        if (!parts.length || parts.some(isIgnored)) return;

        const url = new URL(parts.map(encodeURIComponent).join("/"), dirUrl).pathname;

        if (parts.length === 1) {
          rootFiles.push(makeFile(parts[0], url));
        } else {
          if (!subFolders.has(parts[0])) subFolders.set(parts[0], []);
          subFolders.get(parts[0]).push(makeFile(parts.slice(1).join("/"), url));
        }
      });

      const subGroups = [...subFolders]
        .map(([name, files]) => ({ name, files: sortByName(files) }))
        .sort((a, b) => docCollator.compare(a.name, b.name));

      return makeGroups(sortByName(rootFiles), subGroups);

    } catch {
      return null;
    }
  }

  async function loadDocsFolder(folder) {
    const dirUrl = new URL(`${encodePath(folder)}/`, document.baseURI);
    let failure;

    try {
      const root = await readDirectory(dirUrl);

      const subGroups = await Promise.all(
        root.dirs.map(async dir => ({
          name: dir.name,
          files: sortByName(await collectFiles(dir.url, "", 1).catch(() => []))
        }))
      );

      return makeGroups(root.files, subGroups);

    } catch (error) {
      failure = error;
    }

    const manifest = await readManifest(dirUrl);
    if (manifest) return manifest;

    throw failure;
  }


  // ----- Viewer window -----------------------------------------------------

  function ensureDocsModal() {
    if (docs.modal) return docs.modal;

    const modal = el("div", "initiative-modal docs-modal");
    modal.id = "docsModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "docsTitle");
    modal.style.display = "none";

    modal.innerHTML = `
      <div class="docs-box">
        <div class="docs-header">
          <strong id="docsTitle" class="docs-title"></strong>
          <button type="button" class="modal-close docs-close" aria-label="Close">×</button>
        </div>
        <div class="docs-toolbar" hidden>
          <button type="button" class="docs-back">← Back to documents</button>
          <span class="docs-filename"></span>
          <a class="docs-open" target="_blank" rel="noopener"></a>
        </div>
        <div class="docs-tabs" role="tablist" hidden></div>
        <div class="docs-body"></div>
      </div>`;

    document.body.appendChild(modal);

    docs.modal = modal;
    docs.refs = {
      title: modal.querySelector(".docs-title"),
      close: modal.querySelector(".docs-close"),
      toolbar: modal.querySelector(".docs-toolbar"),
      back: modal.querySelector(".docs-back"),
      filename: modal.querySelector(".docs-filename"),
      open: modal.querySelector(".docs-open"),
      tabs: modal.querySelector(".docs-tabs"),
      body: modal.querySelector(".docs-body")
    };

    modal.addEventListener("click", event => {
      if (event.target === modal || event.target.closest(".docs-close")) {
        closeModal("docsModal");
      } else if (event.target.closest(".docs-back")) {
        showDocsList(true);
      }
    });

    modal.addEventListener("keydown", event => {
      if (event.key !== "Tab") return;

      const focusable = [...modal.querySelectorAll("button, a[href]")]
        .filter(node => !node.disabled && node.offsetParent !== null);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    docs.refs.tabs.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;

      const tabs = [...docs.refs.tabs.querySelectorAll(".docs-tab")];
      const current = tabs.indexOf(document.activeElement);
      if (current < 0) return;

      let next = current;
      if (event.key === "ArrowRight") next = current + 1;
      if (event.key === "ArrowLeft") next = current - 1;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;

      event.preventDefault();
      selectDocsTab((next + tabs.length) % tabs.length, true);
    });

    return modal;
  }

  function setDocsMessage(kind, text, hint) {
    const box = el("div", `docs-message docs-message--${kind}`);
    box.appendChild(el("p", "docs-message-text", text));
    if (hint) box.appendChild(el("p", "docs-message-hint", hint));

    docs.refs.body.className = "docs-body";
    docs.refs.body.replaceChildren(box);
  }

  function showDocsError(error) {
    const path = `${docs.state.folder}/`;

    if (error && error.status === 404) {
      setDocsMessage(
        "error",
        `The folder “${path}” was not found.`,
        "Create this folder in the project root and put your documents in it."
      );
    } else {
      setDocsMessage(
        "error",
        "The documents could not be loaded.",
        "Run the presentation through a local web server (see README), or add a manifest.json to the folder if your host cannot list folders."
      );
    }
  }

  function renderDocsTabs() {
    const { refs, state } = docs;

    refs.tabs.replaceChildren();
    refs.tabs.hidden = !state.tabbed;

    if (!state.tabbed) return;

    state.groups.forEach((group, index) => {
      const tab = el("button", "docs-tab");
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(index === state.active));
      tab.tabIndex = index === state.active ? 0 : -1;
      tab.classList.toggle("active", index === state.active);
      tab.append(el("span", "", group.name), el("small", "docs-tab-count", String(group.files.length)));
      tab.addEventListener("click", () => selectDocsTab(index, false));
      refs.tabs.appendChild(tab);
    });
  }

  function selectDocsTab(index, focusTab) {
    docs.state.active = index;
    showDocsList(false);

    if (focusTab) {
      const tab = docs.refs.tabs.querySelectorAll(".docs-tab")[index];
      if (tab) tab.focus();
    }
  }

  function showDocsList(restoreFocus) {
    const { refs, state } = docs;
    if (!state) return;

    state.view = "list";
    state.file = null;

    refs.toolbar.hidden = true;
    renderDocsTabs();

    const group = state.groups[state.active];

    if (!group || !group.files.length) {
      const place = group && group.sub ? `${state.folder}/${group.name}` : state.folder;

      setDocsMessage(
        "empty",
        group && group.sub
          ? `No documents have been added to “${group.name}” yet.`
          : "No documents have been added yet.",
        `Place files in the folder “${place}/” and open this window again.`
      );
      return;
    }

    const list = el("ul", "docs-list");

    group.files.forEach((file, index) => {
      const item = el("li");
      const button = el("button", "docs-item");
      button.type = "button";
      button.dataset.index = String(index);

      button.append(
        el("span", `docs-chip docs-chip--${file.kind}`, chipLabel(file)),
        el("span", "docs-item-name", file.label),
        el("span", "docs-item-hint", previewKind(file.ext) ? "VIEW ↗" : "OPEN ↗")
      );

      button.addEventListener("click", () => openDocsFile(file, index));
      item.appendChild(button);
      list.appendChild(item);
    });

    refs.body.className = "docs-body";
    refs.body.replaceChildren(list);

    if (restoreFocus) {
      const item = list.querySelector(`.docs-item[data-index="${state.lastIndex}"]`);
      if (item) item.focus();
    }
  }

  function buildFallback(file, message) {
    const box = el("div", "docs-fallback");

    const link = el("a", "docs-download", "Download file ↓");
    link.href = file.url;
    link.setAttribute("download", file.name.split("/").pop());

    box.append(
      el("span", `docs-chip docs-chip--${file.kind} docs-chip--large`, chipLabel(file)),
      el("h3", "docs-fallback-name", file.label),
      el("p", "docs-fallback-text", message),
      link
    );

    return box;
  }

  function buildViewer(file) {
    const kind = previewKind(file.ext);

    if (kind === "pdf") {
      const frame = el("iframe", "docs-frame");
      frame.title = file.name;
      frame.src = file.url;
      return frame;
    }

    if (kind === "image") {
      const box = el("div", "docs-media");
      const image = el("img");
      image.alt = file.label;
      image.src = file.url;
      image.addEventListener("error", () =>
        box.replaceChildren(buildFallback(file, "This image could not be displayed.")));
      box.appendChild(image);
      return box;
    }

    if (kind === "video" || kind === "audio") {
      const box = el("div", "docs-media");
      const media = el(kind);
      media.controls = true;
      media.preload = "metadata";
      media.src = file.url;
      media.addEventListener("error", () =>
        box.replaceChildren(buildFallback(file, "This file cannot be played in the browser.")));
      box.appendChild(media);
      return box;
    }

    if (kind === "text") {
      const pre = el("pre", "docs-text", "Loading…");

      fetch(file.url, { cache: "no-store" })
        .then(response => {
          if (!response.ok) throw new Error("load failed");
          return response.text();
        })
        .then(text => {
          pre.textContent = text.length > 300000
            ? `${text.slice(0, 300000)}\n\n… (shortened – use “Open in new tab” for the full file)`
            : text;
        })
        .catch(() => {
          if (pre.isConnected) pre.replaceWith(buildFallback(file, "This file could not be loaded."));
        });

      return pre;
    }

    return buildFallback(
      file,
      `A browser preview is not available for ${file.ext ? "." + file.ext : "this type of"} files.`
    );
  }

  function openDocsFile(file, index) {
    const { refs, state } = docs;

    state.view = "viewer";
    state.file = file;
    state.lastIndex = index;

    const previewable = Boolean(previewKind(file.ext));

    refs.tabs.hidden = true;
    refs.toolbar.hidden = false;
    refs.filename.textContent = file.name;

    refs.open.href = file.url;
    refs.open.textContent = previewable ? "Open in new tab ↗" : "Download ↓";

    if (previewable) {
      refs.open.removeAttribute("download");
    } else {
      refs.open.setAttribute("download", file.name.split("/").pop());
    }

    refs.body.className = "docs-body docs-body--viewer";
    refs.body.replaceChildren(buildViewer(file));
    refs.back.focus();
  }

  function openDocsViewer(trigger) {
    const modal = ensureDocsModal();
    const { refs } = docs;

    const folder = docsFolderPath(trigger.dataset.docsFolder);
    const title = trigger.dataset.docsTitle || trigger.dataset.docsFolder || "Documents";
    const token = ++docs.token;

    docs.trigger = trigger;
    docs.state = { title, folder, groups: [], tabbed: false, active: 0, view: "loading", file: null, lastIndex: 0 };

    refs.title.textContent = title;
    refs.toolbar.hidden = true;
    refs.tabs.hidden = true;

    if (!folder) {
      setDocsMessage("error", "No folder is set for this card.", "Add data-docs-folder=\"folder-name\" to the button.");
      openModal("docsModal");
      refs.close.focus();
      return;
    }

    setDocsMessage("loading", "Loading documents…");
    openModal("docsModal");
    refs.close.focus();

    loadDocsFolder(folder)
      .then(result => {
        if (token !== docs.token) return;
        Object.assign(docs.state, result);
        showDocsList(false);
      })
      .catch(error => {
        if (token !== docs.token) return;
        showDocsError(error);
      });

    return modal;
  }

  // Called when the viewer closes: stops media / PDF frames and clears state.
  function resetDocsViewer() {
    if (!docs.modal) return;

    docs.token += 1;
    docs.refs.body.replaceChildren();
    docs.refs.tabs.replaceChildren();
    docs.state = null;

    const trigger = docs.trigger;
    docs.trigger = null;

    if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
  }


  // ==========================================
  // EVENT DELEGATION
  // ==========================================

  function initialiseInteractiveEvents() {

    // CLICK EVENTS

    slidesContainer.addEventListener("click", function(event) {

      const target = event.target instanceof Element
        ? event.target
        : null;

      if (!target) return;


      // GENERIC "VIEW DOCUMENTS" BUTTONS (data-docs-folder)

      const docsTrigger = target.closest("[data-docs-folder]");

      if (docsTrigger) {
        openDocsViewer(docsTrigger);
        return;
      }


      // PRE-SEMESTER READINESS CARD

      const preSemesterCard = target.closest(".pre-semester-card");

      if (preSemesterCard) {
        openPreSemesterReports();
        return;
      }


      // PRE-SEMESTER PDF REPORT BUTTONS

      const auditReportButton = target.closest(".audit6-report-button");

      if (auditReportButton) {

        openPreSemesterPdf(
          auditReportButton.dataset.auditPdf,
          auditReportButton.dataset.auditTitle
        );

        return;
      }


      // POLICY CARDS

      const policyCard = target.closest(".policy-card");

      if (policyCard) {

        openPolicy(
          policyCard.dataset.policy,
          policyCard.dataset.policyTitle
        );

        return;
      }


      // INITIATIVE CARDS

      const initiativeCard = target.closest(".initiative-card");

      if (initiativeCard) {

        if (initiativeCard.dataset.action === "monthly") {
          openMonthlyReports();
        }

        if (initiativeCard.dataset.action === "drug") {
          openDrugOfWeek();
        }

        return;
      }


      // MONTH SELECTION

      const monthButton = target.closest(".month-report-button");

      if (monthButton) {

        openMonthlyReport(monthButton.dataset.month);

        return;
      }


      // DRUG OF THE WEEK TABS

      const drugTab = target.closest(".drug-tab");

      if (drugTab) {

        showDrugTab(drugTab.dataset.drugTab);

        return;
      }


      // CLOSE BUTTONS

      const closeButton = target.closest("[data-close]");

      if (closeButton) {

        closeModal(closeButton.dataset.close);

        return;
      }


      // CLOSE WHEN CLICKING OUTSIDE MODAL CONTENT

      const modal = target.classList.contains("initiative-modal")
        ? target
        : null;

      if (modal) {
        closeModal(modal.id);
      }

    });


    // KEYBOARD ACCESS FOR CARDS AND REPORTS

    slidesContainer.addEventListener("keydown", function(event) {

      const target = event.target instanceof Element
        ? event.target
        : null;

      if (!target) return;

      const isCard =
        target.matches(".policy-card, .initiative-card, .pre-semester-card");

      const isAuditReport =
        target.matches(".audit6-report-button");

      if (!isCard && !isAuditReport) return;

      if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        if (isAuditReport) {

          openPreSemesterPdf(
            target.dataset.auditPdf,
            target.dataset.auditTitle
          );

        } else if (target.classList.contains("pre-semester-card")) {

          openPreSemesterReports();

        } else if (target.classList.contains("policy-card")) {

          openPolicy(
            target.dataset.policy,
            target.dataset.policyTitle
          );

        } else if (target.dataset.action === "monthly") {

          openMonthlyReports();

        } else if (target.dataset.action === "drug") {

          openDrugOfWeek();

        }

      }

    });

  }


  // ==========================================
  // LOAD SLIDES
  // ==========================================

  async function loadSlides() {

    try {

      const slideMarkup = await Promise.all(

        slideFiles.map(async filePath => {

          const response = await fetch(filePath);

          if (!response.ok) {
            throw new Error(
              `Unable to load ${filePath} (${response.status})`
            );
          }

          return response.text();

        })

      );

      slidesContainer.innerHTML = slideMarkup.join("\n");

      slides = Array.from(
        slidesContainer.querySelectorAll(".slide")
      );

      if (slides.length !== slideFiles.length) {
        throw new Error(
          "The number of loaded slides does not match the slide list."
        );
      }

      initialisePresentation();

      showSlide(0);

    } catch (error) {

      console.error("Presentation loading error:", error);

      slidesContainer.innerHTML = `
        <div style="padding:30px;color:#b00020;">
          <h2>Presentation Loading Error</h2>
          <p class="error-detail"></p>
        </div>
      `;

      const detail = slidesContainer.querySelector(".error-detail");

      if (detail) {
        detail.textContent = error.message;
      }

    }

  }


  // ==========================================
  // SHOW SLIDE
  // ==========================================

  function showSlide(index) {

    if (!slides.length) return;

    if (isAnyModalOpen()) {
      closeAllModals();
    }

    currentSlideIndex = Math.max(
      0,
      Math.min(slides.length - 1, index)
    );

    slides.forEach((slide, slideIndex) => {

      const isActive = slideIndex === currentSlideIndex;

      slide.classList.toggle("active", isActive);

      slide.setAttribute(
        "aria-hidden",
        String(!isActive)
      );

    });

    const totalSlides = slides.length;

    counter.textContent =
      `${String(currentSlideIndex + 1).padStart(2, "0")} / ${String(totalSlides).padStart(2, "0")}`;

    progressBar.style.width =
      `${((currentSlideIndex + 1) / totalSlides) * 100}%`;

    const slideTitle =
      slides[currentSlideIndex].dataset.title || "SVIET IQAC";

    document.title = `${slideTitle} | SVIET IQAC`;

    previousButton.disabled = currentSlideIndex === 0;

    nextButton.disabled =
      currentSlideIndex === totalSlides - 1;

  }


  function goToPreviousSlide() {
    showSlide(currentSlideIndex - 1);
  }


  function goToNextSlide() {
    showSlide(currentSlideIndex + 1);
  }


  // ==========================================
  // KEYBOARD NAVIGATION
  // ==========================================

  function handleKeyboardNavigation(event) {

    const key = event.key;

    if (isAnyModalOpen()) {

      if (key === "Escape") {
        event.preventDefault();
        closeAllModals();
      }

      return;
    }

    if (key === " " && event.target instanceof Element &&
        event.target.closest("[data-docs-folder]")) {
      return;
    }

    if (["ArrowRight", "PageDown", " "].includes(key)) {

      event.preventDefault();
      goToNextSlide();

    } else if (["ArrowLeft", "PageUp"].includes(key)) {

      event.preventDefault();
      goToPreviousSlide();

    } else if (key === "Home") {

      showSlide(0);

    } else if (key === "End") {

      showSlide(slides.length - 1);

    } else if (key.toLowerCase() === "f") {

      toggleFullscreen();

    }

  }


  // ==========================================
  // FULLSCREEN
  // ==========================================

  function toggleFullscreen() {

    if (!document.fullscreenElement) {

      document.documentElement.requestFullscreen?.();

    } else {

      document.exitFullscreen?.();

    }

  }


  // ==========================================
  // TOUCH NAVIGATION
  // ==========================================

  function handleTouchStart(event) {

    if (isAnyModalOpen()) return;

    touchStartX = event.changedTouches[0].screenX;

  }


  function handleTouchEnd(event) {

    if (isAnyModalOpen()) return;

    if (touchStartX === null) return;

    const touchEndX = event.changedTouches[0].screenX;

    const distance = touchEndX - touchStartX;

    if (Math.abs(distance) > 55) {

      if (distance < 0) {
        goToNextSlide();
      } else {
        goToPreviousSlide();
      }

    }

    touchStartX = null;

  }


  // ==========================================
  // INITIALISE PRESENTATION
  // ==========================================

  function initialisePresentation() {

    previousButton.addEventListener(
      "click",
      goToPreviousSlide
    );

    nextButton.addEventListener(
      "click",
      goToNextSlide
    );

    document.addEventListener(
      "keydown",
      handleKeyboardNavigation
    );

    deck.addEventListener(
      "touchstart",
      handleTouchStart,
      { passive: true }
    );

    deck.addEventListener(
      "touchend",
      handleTouchEnd,
      { passive: true }
    );

    initialiseInteractiveEvents();

  }


  // ==========================================
  // START PRESENTATION
  // ==========================================

  loadSlides();

})();
