# JSON-Driven Personal Portfolio Website

**Author:** Xhianlee Ashville Roman
**Section:** AIBJ1
**Course:** IT 110 – Final Project

## Description
A personal portfolio website whose content (profile, skills, projects, education, and contact links) is stored in `data/portfolio.json`. JavaScript fetches the file and builds the page with DOM manipulation, so new content appears without editing the HTML or the rendering code. The design continues the look of my Nuxt Activity 1 portfolio: an animated gradient background, serif headings, and dark and light themes.

## Technologies
HTML5, CSS3 (Flexbox, Grid, media queries), vanilla JavaScript (fetch, DOM), JSON, GitHub Pages.

## Features
- Content loaded with `fetch()` from `data/portfolio.json`, with loading and error states
- Dynamic rendering of personal details, skills, hobbies, projects, education, and social links from arrays
- Dark / light mode (saved in the browser)
- Mobile navigation menu
- Project filter by technology
- Active navigation highlight while scrolling
- Scroll progress bar, cursor glow, and click ripple effects
- Responsive layout for mobile, tablet, and desktop; visible keyboard focus styles

## Links
- Repository: https://github.com/xashville/roman-xhianlee-portfolio
- Live site: https://xashville.github.io/roman-xhianlee-portfolio/

## Screenshots
Captured from the deployed site.

| Desktop | Mobile |
| --- | --- |
| ![Desktop view of the portfolio](screenshots/websiteview.png) | ![Mobile view of the portfolio](screenshots/mobileview.png) |

## Folder structure
```
Roman_XhianleeAshville_AIBJ1/
├── index.html
├── README.md
├── data/portfolio.json
├── css/style.css
├── js/script.js
├── images/ (profile.jpg, project1.jpg, project2.jpg, project3.jpg)
└── screenshots/ (desktop.png, mobile.png)
```

## Run locally
`fetch()` does not work with `file://`. Use a local server, such as the VS Code Live Server extension, or run `python -m http.server` in this folder and open http://localhost:8000.

## Add a project
Open `data/portfolio.json`, add a new object to the `projects` array with `title`, `description`, `image`, `imageAlt`, `technologies` (array), and `link`, then refresh the page. The card and the technology filter button appear automatically.

## Acknowledgments
Designed and written by the author. No frameworks, libraries, or templates were used for the core website. Fonts (Fraunces and Work Sans) are loaded from Google Fonts. The Ashvill Health Clinic project was built with a team of three.