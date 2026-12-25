// PhysicsLab — questions folder manifest v1.
// HOW TO ADD YOUR QUESTIONS (this folder works offline once uploaded):
//   1. Save a question file here, e.g. my-set-1.js, containing:
//        window.PLABQPACK = { mcq: [], pyq: [], figs: {} };
//      mcq row:  ["NEET", "Chapter Name", 0, "Question text", ["A","B","C","D"], ansIndex, "Solution", null, "Topic"]
//      pyq row:  ["NEET", 2024, "Chapter Name", "Question text", ["A","B","C","D"], ansIndex, "Solution", null, "Topic"]
//      - field 8: "img:pic1" attaches a picture to the question, null if none
//      - field 9: topic name (optional) — makes the question searchable topic-wise
//      - text AND options may contain inline pictures: "Wire {{img:pic2}} shows…"
//      - figs: { pic1: "data:image/jpeg;base64,…", pic2: "…" }  (pictures embedded in the file)
//   2. Add the file name to the list below (one per line).
//   3. Upload the questions/ folder with your site files (next to index.html).
// Every question then shows automatically for all students — chapter-wise AND topic-wise. 100% free.
window.PLABQFILES = [
  'my-bank.js',  // <-- THE one editable bank (questions + pictures live in this file)
  'neet-archive-bank.js', // verified NEET Physics PYQs: 2025, 2023, 2022
  'neet-legacy-bank.js', // historical NEET/AIPMT Physics archive: 2021-2000
  'neet-supplement-bank.js', // NEET 2024 re-exam, 2023 Manipur, 2022 Phase 2
  'jee-figures.js',
  'jee-pyq-01.js',
  'jee-pyq-02.js',
  'jee-pyq-03.js',
  'jee-pyq-04.js',
  'jee-pyq-05.js',
  'jee-pyq-06.js',
  'jee-pyq-07.js',
  'jee-pyq-08.js',
  'jee-pyq-09.js',
  'jee-pyq-10.js'
];
