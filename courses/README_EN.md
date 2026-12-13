# Course Center

[简体中文](README_CN.md) · **English** · [Overview](README.md) · [Study & Competitions](../portal/docs/sections/learning-quiz/README_EN.md) · [Repository](../README_EN.md)

The [Course Center](https://etherealnymph.github.io/web-projects/courses/) brings together lessons, quizzes and experiments. Browse the source pages for the seven built-in subjects below.

[Mathematics and number sense](math/index.html) · [Circuits and EDA](circuits/index.html) · [Semiconductors and analog ICs](semiconductor/index.html) · [Signals, measurement and control](signals/index.html) · [Physics and natural sciences](physics/index.html) · [Digital logic and embedded systems](computing/index.html) · [Technical English and bilingual vocabulary](english/index.html)

## Start the local server

Run this command from the repository root and open the [local course center](http://127.0.0.1:8123/courses/).

```bash
python courses/serve.py
```

The server listens on the loopback interface. Pass `--port 8124` to use a different port and adjust the URL accordingly.

## Courses and slides

- Choose **新建课程** to create a course entry and a folder at `courses/materials/<course-id>/ppt/`. On the course page you can upload and download `.ppt` and `.pptx` files and edit terms.
- You can also copy slides directly into the course’s `ppt/` folder. The local page refreshes automatically. Choose **刷新课件列表** to scan the folder immediately.
- A custom course keeps its title, description and extra terms in the adjacent `course.json`. Each glossary entry has three fields, `[Chinese term, English term or abbreviation, explanation]`.
- Before publishing a static copy, run `python courses/serve.py --build-catalog` to refresh the [catalog](materials/catalog.json). Check that the slides can be shared publicly and include them in the deployment. Static hosting supports browsing, term lookup and downloads. Creating courses and uploading slides require the local server.

## Review and experiments

- Use **错题与复习** in either question bank to record results, filter by topic or section and review by date. The portal and course center can open recent questions, export records and merge imports.
- Run a simulation in [Circuit Lab](../circuit-lab/), select **保存实验并记入札记** and accept it in [Silicon Notes](../silicon-notes/). Select **在观澜电路重开实验** to load the project and its baseline, change a parameter and run it again to compare waveforms.

## Back up your work

Use the same browser and site address for the course center, circuits and notes. Before switching to a different address such as GitHub Pages, choose **导出课程进度** to save course progress, bookmarks, the current circuit project and saved experiments. Import the file at the new address. Back up note text with the private export in Silicon Notes and copy the materials folder separately for slides.

[Page source](index.html) · [Local server](serve.py) · [Progress](progress.js) · [Experiments](experiments.mjs)
