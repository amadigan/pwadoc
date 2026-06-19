// test utility to print the home page
import { HTMLDocument, toHTML } from "./web/html.ts";
import { Home } from "./web/home.ts";

const homeDocument: HTMLDocument = Home();
const htmlContent: string = toHTML(homeDocument);
console.log(htmlContent);
