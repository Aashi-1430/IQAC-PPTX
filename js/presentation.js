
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

    document.body.style.overflow = "";
  }


  function closeAllModals() {
    [
      "policyModal",
      "monthlyModal",
      "monthlyViewerModal",
      "drugModal",
      "preSemesterReportsModal",
      "preSemesterPdfModal"
    ].forEach(closeModal);
  }


  function isAnyModalOpen() {
    return [
      "policyModal",
      "monthlyModal",
      "monthlyViewerModal",
      "drugModal",
      "preSemesterReportsModal",
      "preSemesterPdfModal"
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
  // EVENT DELEGATION
  // ==========================================

  function initialiseInteractiveEvents() {

    // CLICK EVENTS

    slidesContainer.addEventListener("click", function(event) {

      const target = event.target instanceof Element
        ? event.target
        : null;

      if (!target) return;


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
