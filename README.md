# Primary Quiz Maker

A classroom quiz maker and game tool for Primary 1–6 teachers, built by Rica Mae G. Supa.

Create quizzes for **Math, English, Science, and Computer**, tag them by grade level and curriculum framework (**IB, Cambridge, or US standards**), then play them in class or print them as a worksheet.

**Live site:** https://primary-quiz-maker.pages.dev/

## Play modes

- **Classic Quiz** — one question at a time on the big screen, with a countdown timer, colourful answer tiles, points, and a final score. Inspired by the live game format of Kahoot!.
- **Team Grid** — numbered tiles on one screen, no student devices needed. Teams take turns choosing a tile and answering together. Inspired by Baamboozle's one-screen classroom games.
- **Worksheet** — the same quiz as a printable practice sheet, with an optional answer key and a shuffle button for a fresh order. Inspired by AdaptedMind's math worksheets and practice games.

## Features

- Kid-friendly design with a mascot guide (Professor Hoot), browse by grade pills (P1–P6), subject chips, and skill/topic chips
- **Mixed Practice** — shuffled questions from across your quizzes, filtered by subject and grade, with a review round and printable worksheet built from just the questions a student missed
- Stars (1–3) and a **Mastered** badge on every quiz card, plus a My Progress dashboard: stars earned, average correct, skills mastered, and progress bars by subject
- Quiz library with search and filters by subject, grade (Primary 1–6), and standard (IB / Cambridge / US)
- Quiz editor: title, subject, grade, standard, topic, and a learning objective / standard code field the teacher fills in
- Question editor: question text, four choices, correct answer, time limit, points, and an explanation shown after answering
- Sample quizzes for Math, English, Science, and Computer that you can edit or delete
- Results saved in the browser for Classic Quiz attempts
- Export and import your quiz library as a JSON file
- Works from a single folder — no build step, no account

## About the standards selector

IB, Cambridge, and US are tags to help you organise quizzes by the framework you teach. This tool does not claim official alignment with any framework. Enter the exact objective or standard code from your own curriculum documents in the objective field.

## References

These sites were used as design and feature references only. This project is not affiliated with them, and no content, questions, branding, or assets were copied from them.

- Kahoot! — https://kahoot.it/
- Baamboozle — https://www.baamboozle.com/
- AdaptedMind Math Worksheets — https://www.adaptedmind.com/Math-Worksheets.html

## Run it

Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages).

Your quizzes and results are saved in your browser's local storage on the device you use. Use Export to back up your quiz library or move it to another device.

## Roadmap

- Student join with a game PIN
- Image questions
- Question bank shared across quizzes
- CSV results export
