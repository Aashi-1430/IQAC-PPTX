SVIET IQAC PRESENTATION — MODULAR VERSION
==========================================

PROJECT STRUCTURE
-----------------
SVIET_IQAC_Modular_Presentation/
|
|-- index.html
|   Main presentation page. Normally, you do not need to edit this file.
|
|-- slides/
|   |-- 01-title-slide.html
|   |-- 02-iqac-composition.html
|   |-- 03-what-we-planned.html
|   |-- 04-pre-audit-observations.html
|   |-- 05-policies-and-initiatives.html
|   |-- 06-previous-semester-findings.html
|   |-- 07-next-semester-plan.html
|   |-- 08-way-forward.html
|
|-- css/
|   |-- styles.css
|
|-- js/
|   |-- presentation.js
|
|-- README.txt


HOW TO EDIT A SLIDE
-------------------
1. Open the slides folder.
2. Open the slide file you want to change.
3. Edit its headings, paragraphs, cards, tables or other slide content.
4. Save the file and refresh the presentation in your browser.

Examples:
- Change the IQAC composition: 02-iqac-composition.html
- Change semester targets: 03-what-we-planned.html
- Change pre-audit observations: 04-pre-audit-observations.html
- Change next semester plan: 07-next-semester-plan.html


HOW TO CHANGE THE DESIGN
------------------------
Open css/styles.css.

This file contains the common colours, fonts, slide layouts, cards,
tables, spacing, responsive rules and navigation button styling.
A change here can affect all slides.


HOW TO CHANGE NAVIGATION OR ADD A SLIDE
---------------------------------------
Open js/presentation.js.

The slideFiles array near the top lists the slide files in presentation
order. To add a slide:
1. Create a new HTML file in the slides folder.
2. Add its relative path to the slideFiles array in the correct position.
3. Keep the slide's outer element in this format:
   <section class="slide" data-title="Your Slide Title">
     ...your slide content...
   </section>

The counter and progress bar update automatically based on the number
of slide files in the array.


HOW TO RUN THE PRESENTATION
---------------------------
Because the main page loads separate slide files, do not open index.html
directly by double-clicking it. Run it through a local web server.

OPTION A — Python (if Python is installed)
1. Extract the ZIP file.
2. Open the extracted project folder.
3. Click the address bar in File Explorer, type cmd and press Enter.
4. Run:
       python -m http.server 8000
5. Open this address in your browser:
       http://localhost:8000

OPTION B — VS CODE
1. Open the extracted project folder in VS Code.
2. Install the "Live Server" extension if it is not already installed.
3. Right-click index.html.
4. Select "Open with Live Server".


PRESENTATION CONTROLS
---------------------
- Right Arrow / Page Down / Space : Next slide
- Left Arrow / Page Up            : Previous slide
- Home                            : First slide
- End                             : Last slide
- F                               : Toggle fullscreen
- On touch screens                : Swipe left or right


NOTE
----
The original eight-slide content and visual styling have been retained.
Update placeholders such as [X], [N] and [Insert evidence / outcome]
inside the relevant slide file when you are ready.


"VIEW DOCUMENTS" BUTTONS (GENERIC DOCUMENT VIEWER)
--------------------------------------------------
Any card, on any slide, can show the documents kept in its own folder.

How it works
- Every card (or button-block) has a folder in the project root, next to
  css/, js/ and slides/:

    Slide "Audit Observations & Key Findings"
      audit-observations/   (01 Pre-Semester Readiness)
      during-semester/      (02)
      end-semester-audit/   (03)
      corrective-actions/   (04)

    Slide "The Way Forward"
      01. New IQAC Composition - each block of the org chart is a button:
        project-director/   aashish-sharma/   harsimran-singh/
        coordinator-2/      coordinator-3/    coordinators-4-and-5/
      02. New Initiatives
        departmental-monthly-progress-reports/   dqac/
        predefined-targets-for-hods/
      03. New Policies
        teaching-load-and-timetable-policy/      dca-policy/

- Put any documents in a card's folder (PDF, Word, Excel, PowerPoint,
  images, video, text ...) and click the card's "View Documents" button.
  Nothing else needs to be edited - new files appear automatically.
- If the folder contains SUB-FOLDERS, the viewer shows one TAB per sub-folder
  with that sub-folder's documents inside. Files placed directly in the
  card's folder (not in a sub-folder) appear under a "General" tab.

      dqac/
        Minutes/        -> tab "Minutes"
        Circulars/      -> tab "Circulars"
        Overview.pdf    -> tab "General"

- Inside the viewer, click a document to open it:
    PDF, images, video, audio, .txt/.csv/.md  -> shown in the window
    Word, Excel, PowerPoint and other formats -> "Download" (browsers cannot
                                                 display these inline)
  Hidden files (starting with ".") and temporary Office files (~$...) are
  never listed.

Add the button to ANY other card (including slide 08)
- Put this inside the card and create a folder with the same name:

      <button type="button" class="doc-view-btn"
              data-docs-folder="my-folder"
              data-docs-title="Title shown in the viewer">
        View Documents <span aria-hidden="true">↗</span>
      </button>

  (data-docs-folder works on any element, not only buttons.)

Move all card folders into one parent folder (optional)
- In js/presentation.js change  DOCUMENTS_BASE_PATH = "";  to e.g.
  "documents"  and the folders are then read from documents/<folder>/.
  Re-run tools/generate-manifests.py if you use manifests (below).

Important - web server required
- The viewer reads the folder listing from the web server, so run the
  presentation as described in "HOW TO RUN THE PRESENTATION"
  (python -m http.server, or VS Code Live Server).
- If you publish the files on a host that does NOT show folder listings
  (e.g. GitHub Pages, Netlify), run this once after every change to the
  documents and upload the generated manifest.json files too:

      python tools/generate-manifests.py
