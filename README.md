# JSON-Driven Personal Portfolio Website

**Author:** Andrea Glecy A. Semine
**Course:** IT 110 Final Project

## Description
A responsive portfolio with a dark purple "Architect" theme. Portfolio data and visible interface copy are loaded from `data/portfolio.json` and rendered with JavaScript.

## Technologies
HTML5, CSS3, vanilla JavaScript (ES6+), JSON, GitHub Pages. No frameworks or libraries.

## Features
- Content rendered dynamically from JSON, with loading and error states
- Mobile navigation menu
- Project category filter (generated from the data) and search
- Scroll progress bar
- Active-section navigation highlighting (IntersectionObserver)
- Dark / light theme, saved in `localStorage`
- Back-to-top and copy-email buttons
- Responsive Grid and Flexbox layout, keyboard focus styles, reduced-motion support

## Data-driven architecture
1. `index.html` contains the semantic page structure and empty render targets.
2. `js/script.js` fetches `data/portfolio.json`, checks the response, and renders navigation, headings, portfolio sections, controls, and footer copy from the JSON.
3. Render functions create elements with `createElement` and `textContent`.
4. Update the JSON to change portfolio text, projects, skills, education, social links, or interface labels.

## Run locally
`python -m http.server 8000`, then open http://localhost:8000

## Links
- https://github.com/drenaissance/semine-andreaglecy-portfolio.git
- https://drenaissance.github.io/semine-andreaglecy-portfolio/

## Acknowledgements
Code and illustrations developed with help from Claude (AI).
