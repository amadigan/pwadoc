# Texinfo plugin design

The Texinfo plugin is designed to convert Texinfo books to HTML, as well as allow indexing of the plain text content and track links between pages, for search
purposes.

## Parser Design

The parser uses a tokenizer to convert the Texinfo source into a stream of tokens. The parser then collects tokens into groups based on the Texinfo syntax.
A texinfo files is generally defined as a set of nodes, possibly with a title page and copyright page. Texinfo tokens appearing before the title page or first
node are included as a separate list of tokens.

## Texinfo to HTML

The Texinfo HTML renderer renders nodes as HTML pages. The renderer generates the HTML in two forms:

- A single HTML page for the entire book
- A set of HTML pages for each node

Both forms operate similarly for the user, but the single page form can also be used to generate a PDF file using a print stylesheet. The Texinfo renderer
uses modern HTML5 and CSS, such as dark mode, a floating table of contents, and a responsive design.
