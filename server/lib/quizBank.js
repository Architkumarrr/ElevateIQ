const quizBank = {
  HTML: [
    { question: "Which element represents the main content unique to a page?", topic: "Semantic HTML", options: ["<main>", "<aside>", "<footer>", "<summary>"], correct: 0 },
    { question: "Which attribute connects a label to a form input?", topic: "Forms and Accessibility", options: ["name", "for", "target", "role"], correct: 1 },
    { question: "Which element is used for a standalone, self-contained composition?", topic: "Semantic HTML", options: ["<section>", "<article>", "<div>", "<span>"], correct: 1 },
    { question: "Which attribute provides alternative text for an image?", topic: "Forms and Accessibility", options: ["title", "alt", "caption", "description"], correct: 1 },
    { question: "Which input type provides built-in email format validation?", topic: "Forms and Accessibility", options: ["text", "mail", "email", "address"], correct: 2 },
  ],
  CSS: [
    { question: "Which layout system is designed for two-dimensional rows and columns?", topic: "CSS Grid", options: ["Float", "Grid", "Inline", "Position"], correct: 1 },
    { question: "Which selector has the highest specificity?", topic: "Selectors and Specificity", options: [".card", "#card", "article", "*"], correct: 1 },
    { question: "What does `box-sizing: border-box` include in an element's declared width?", topic: "Box Model", options: ["Content only", "Content and padding", "Content, padding and border", "Margin only"], correct: 2 },
    { question: "Which rule applies styles based on viewport conditions?", topic: "Responsive Design", options: ["@font-face", "@media", "@keyframes", "@supports"], correct: 1 },
    { question: "Which Flexbox property aligns items along the main axis?", topic: "Flexbox", options: ["align-items", "justify-content", "align-content", "place-items"], correct: 1 },
  ],
  JavaScript: [
    { question: "Which keyword declares a block-scoped variable that can be reassigned?", topic: "Variables and Scope", options: ["var", "let", "const", "static"], correct: 1 },
    { question: "What does `Array.prototype.map()` return?", topic: "Arrays and Methods", options: ["The original array", "A new transformed array", "A number", "A boolean"], correct: 1 },
    { question: "Which syntax waits for a Promise inside an async function?", topic: "Promises and Async", options: ["defer", "await", "yield", "then!"], correct: 1 },
    { question: "What is the result of `typeof null` in JavaScript?", topic: "Types and Values", options: ["null", "undefined", "object", "boolean"], correct: 2 },
    { question: "Which method converts a JSON string into a JavaScript value?", topic: "JSON", options: ["JSON.stringify()", "JSON.parse()", "Object.toJSON()", "String.decode()"], correct: 1 },
  ],
  React: [
    { question: "Which Hook stores local component state?", topic: "React Hooks and State", options: ["useEffect", "useState", "useRef", "useMemo"], correct: 1 },
    { question: "Why should list elements have stable keys?", topic: "Lists and Keys", options: ["To style them", "To help React identify changed items", "To create routes", "To validate props"], correct: 1 },
    { question: "Which Hook is intended for synchronizing with external systems?", topic: "React Hooks and Effects", options: ["useEffect", "useState", "useContext", "useId"], correct: 0 },
    { question: "What is passed from a parent component to a child component?", topic: "Components and Props", options: ["Props", "Reducers", "Effects", "Refs only"], correct: 0 },
    { question: "What does a controlled input use as its displayed value?", topic: "Forms and State", options: ["A React state value", "A CSS variable", "A route parameter", "A DOM key"], correct: 0 },
  ],
  "Node.js": [
    { question: "What is Node.js primarily used for?", topic: "Node Runtime", options: ["Running JavaScript outside the browser", "Styling web pages", "Storing images only", "Compiling CSS"], correct: 0 },
    { question: "Which module format is used by this Express backend?", topic: "Node Modules", options: ["CommonJS", "AMD only", "CSS Modules", "Sass"], correct: 0 },
    { question: "Which Express middleware parses JSON request bodies?", topic: "Express Middleware", options: ["express.json()", "express.static()", "express.router()", "express.view()"], correct: 0 },
    { question: "What does `npm install` primarily do?", topic: "npm and Packages", options: ["Installs project dependencies", "Starts MongoDB", "Creates a JWT", "Builds HTML"], correct: 0 },
    { question: "Which status code commonly indicates successful resource creation?", topic: "HTTP APIs", options: ["200", "201", "404", "500"], correct: 1 },
  ],
  MongoDB: [
    { question: "What is a MongoDB record called?", topic: "Documents and Collections", options: ["Row", "Document", "Tuple", "Page"], correct: 1 },
    { question: "What does Mongoose provide in a Node.js app?", topic: "Mongoose Models", options: ["An ODM for MongoDB", "A CSS framework", "A React router", "An HTTP server"], correct: 0 },
    { question: "Which operator updates specified fields in a MongoDB document?", topic: "MongoDB Updates", options: ["$set", "$replaceAll", "$select", "$alter"], correct: 0 },
    { question: "Which MongoDB type is commonly used as a document identifier?", topic: "MongoDB Data Types", options: ["ObjectId", "Float32", "DateOnly", "CharId"], correct: 0 },
    { question: "Why add an index to a frequently queried field?", topic: "Indexes and Queries", options: ["To speed up lookups", "To encrypt the field", "To allow duplicate database names", "To convert it to an array"], correct: 0 },
  ],
};

module.exports = quizBank;
