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
