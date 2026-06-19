# Billboard - the frontend CMS

Billboard is a CMS where are all editing functionality is implemented in frontend TypeScript. Changes are saved to a GitHub repository using the GitHub API, and
when upon merge to main, a GitHub Action is triggered to build the site and deploy it to GitHub Pages.

## Plugins

Billboard is built on a plugin system. Each plugin is responsible for rendering a specific part of the site. A plugin may own one or more routes, and/or provide
widgets that can render on other pages.

## Core Plugins

Billboard comes with a set of core plugins to provide basic functionality. These plugins are:

- **Markdown**: A plugin that renders Markdown files as HTML pages.
- **Texinfo**: A plugin that renders Texinfo books as HTML pages.
- **Page Editor**: A plugin that provides a WYSIWYG authoring tool for pages. Saves as HTML fragments.
