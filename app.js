
import {
    basicSetup,
    EditorView
} from "https://esm.sh/codemirror@6.0.1";

import {
    markdown
} from "https://esm.sh/@codemirror/lang-markdown@6.3.2";

import MarkdownIt from
    "https://esm.sh/markdown-it@14.1.0";


// --------------------------------------------------
// Application state
// --------------------------------------------------

let editor = null;

let currentFile = "welcome.md";

let isDirty = false;

let previewTimer = null;


// --------------------------------------------------
// DOM elements
// --------------------------------------------------

const fileSelect =
    document.getElementById("fileSelect");

const newButton =
    document.getElementById("newButton");

const saveButton =
    document.getElementById("saveButton");

const preview =
    document.getElementById("preview");

const status =
    document.getElementById("status");

const editorFilename =
    document.getElementById("editorFilename");

const wordCount =
    document.getElementById("wordCount");


// --------------------------------------------------
// Markdown configuration
// --------------------------------------------------

const md = new MarkdownIt({

    html: false,

    breaks: true,

    linkify: true,

    typographer: true

});


// --------------------------------------------------
// Status
// --------------------------------------------------

function setStatus(message) {

    status.textContent = message;

}


// --------------------------------------------------
// HTML escaping
// --------------------------------------------------

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, char => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[char];

    });

}


// --------------------------------------------------
// Protect mathematics from Markdown parser
// --------------------------------------------------

function protectMath(source) {

    const expressions = [];

    function store(value) {

        const id = expressions.length;

        expressions.push(value);

        return `MATHPLACEHOLDER${id}END`;

    }


    // Protect fenced code blocks first

    const codeBlocks = [];

    source = source.replace(
        /(^|\n)(```|~~~)[^\n]*\n[\s\S]*?\n\2[ \t]*(?=\n|$)/g,
        match => {

            const id = codeBlocks.length;

            codeBlocks.push(match);

            return `CODEBLOCKPLACEHOLDER${id}END`;

        }
    );


    // Protect display mathematics

    source = source.replace(
        /\$\$([\s\S]+?)\$\$/g,
        (_, content) => store(`$$${content}$$`)
    );


    source = source.replace(
        /\\\[([\s\S]+?)\\\]/g,
        (_, content) => store(`\\[${content}\\]`)
    );


    // Protect inline mathematics

    source = source.replace(
        /\\\(([\s\S]+?)\\\)/g,
        (_, content) => store(`\\(${content}\\)`)
    );


    source = source.replace(
        /(?<!\\)\$(?!\$)([^\n$]+?)(?<!\\)\$/g,
        (_, content) => store(`$${content}$`)
    );


    return {

        source,

        expressions,

        codeBlocks

    };

}


// --------------------------------------------------
// Restore protected content
// --------------------------------------------------

function restoreProtected(source, protectedData) {

    source = source.replace(
        /MATHPLACEHOLDER(\d+)END/g,
        (_, index) => protectedData.expressions[
            Number(index)
        ]
    );

    source = source.replace(
        /CODEBLOCKPLACEHOLDER(\d+)END/g,
        (_, index) => protectedData.codeBlocks[
            Number(index)
        ]
    );

    return source;

}


// --------------------------------------------------
// Render Markdown
// --------------------------------------------------

function renderMarkdown(source) {

    const protectedData = protectMath(source);

    let html = md.render(protectedData.source);

    html = restoreProtected(html, protectedData);

    return html;

}


// --------------------------------------------------
// KaTeX configuration
// --------------------------------------------------
const katexOptions = {

    delimiters: [

        {
            left: "$$",
            right: "$$",
            display: true
        },

        {
            left: "\\[",
            right: "\\]",
            display: true
        },

        {
            left: "\\(",
            right: "\\)",
            display: false
        },

        {
            left: "$",
            right: "$",
            display: false
        }

    ],

    throwOnError: false,

    strict: "ignore",

    trust: false,

    output: "htmlAndMathml",

    errorColor: "#cc0000",

    ignoredTags: [

        "script",
        "noscript",
        "style",
        "textarea",
        "pre",
        "code"

    ],

    ignoredClasses: [

        "no-math"

    ],

    macros: {

        "\\R": "\\mathbb{R}",

        "\\N": "\\mathbb{N}",

        "\\Z": "\\mathbb{Z}",

        "\\Q": "\\mathbb{Q}",

        "\\C": "\\mathbb{C}",

        "\\abs": "\\left|#1\\right|",

        "\\norm": "\\left\\|#1\\right\\|"

    }

};

// --------------------------------------------------
// Render mathematical expressions
// --------------------------------------------------

function renderMath() {

    if (
        typeof window.renderMathInElement !== "function"
    ) {

        setStatus("Waiting for KaTeX...");

        return;

    }

    try {

        window.renderMathInElement(
            preview,
            katexOptions
        );

    } catch (error) {

        console.error("KaTeX rendering error:", error);

        setStatus("Mathematical rendering error");

    }

}


// --------------------------------------------------
// Update preview
// --------------------------------------------------

function updatePreview(content) {

    preview.innerHTML = renderMarkdown(content);

    renderMath();


    // Word count

    const words = content
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    wordCount.textContent = `${words} words`;

}


// --------------------------------------------------
// Debounced preview
// --------------------------------------------------

function schedulePreview(content) {

    clearTimeout(previewTimer);

    previewTimer = setTimeout(() => {

        updatePreview(content);

    }, 150);

}


// --------------------------------------------------
// Initialize CodeMirror
// --------------------------------------------------

function initializeEditor(initialContent = "") {

    if (editor) {

        editor.destroy();

        editor = null;

    }


    editor = new EditorView({

        doc: initialContent,

        extensions: [

            basicSetup,

            markdown(),

            EditorView.updateListener.of(update => {

                if (update.docChanged) {

                    const content =
                        update.state.doc.toString();

                    schedulePreview(content);

                    isDirty = true;

                    setStatus("Unsaved changes");

                }

            })

        ],

        parent: document.getElementById("editor")

    });


    updatePreview(initialContent);

}


// --------------------------------------------------
// API: List files
// --------------------------------------------------

async function loadFileList() {

    try {

        const response = await fetch("/api/files");

        if (!response.ok) {

            throw new Error("Could not load files");

        }

        const data = await response.json();

        fileSelect.innerHTML = "";


        data.files.forEach(filename => {

            const option =
                document.createElement("option");

            option.value = filename;

            option.textContent = filename;

            fileSelect.appendChild(option);

        });


        fileSelect.value = currentFile;

    } catch (error) {

        setStatus(error.message);

    }

}


// --------------------------------------------------
// API: Open file
// --------------------------------------------------

async function openFile(filename) {

    if (!filename) return;


    if (isDirty) {

        const proceed = confirm(
            "You have unsaved changes. Continue without saving?"
        );

        if (!proceed) {

            fileSelect.value = currentFile;

            return;

        }

    }


    try {

        setStatus("Loading document...");

        const response = await fetch(
            `/api/files/${encodeURIComponent(filename)}`
        );

        if (!response.ok) {

            throw new Error("Unable to open document");

        }


        const data = await response.json();

        currentFile = filename;

        editorFilename.textContent = filename;

        initializeEditor(data.content);

        isDirty = false;

        fileSelect.value = filename;

        setStatus("Document loaded");


    } catch (error) {

        setStatus(error.message);

    }

}


// --------------------------------------------------
// API: Save file
// --------------------------------------------------

async function saveFile() {

    if (!currentFile || !editor) {

        setStatus("No document selected");

        return;

    }


    const content = editor.state.doc.toString();


    try {

        setStatus("Saving...");

        const response = await fetch(
            `/api/files/${encodeURIComponent(currentFile)}`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    content

                })

            }
        );


        if (!response.ok) {

            throw new Error("Could not save document");

        }


        const result = await response.json();

        isDirty = false;

        setStatus(result.message || "Document saved");

        await loadFileList();


    } catch (error) {

        setStatus(error.message);

    }

}


// --------------------------------------------------
// Create new document
// --------------------------------------------------

async function createNewFile() {

    const filename = prompt(
        "Enter filename (example: notes.md):",
        "new-document.md"
    );

    if (!filename) return;


    if (
        !/^[A-Za-z0-9][A-Za-z0-9 _.-]*\.md$/.test(filename)
        || filename.includes("..")
    ) {

        alert("Enter a valid Markdown filename.");

        return;

    }


    if (isDirty) {

        const proceed = confirm(
            "Discard the current unsaved changes?"
        );

        if (!proceed) return;

    }


    try {

        const response = await fetch(
            `/api/files/${encodeURIComponent(filename)}`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify({

                    content: ""

                })

            }
        );


        if (!response.ok) {

            throw new Error("Could not create document");

        }


        currentFile = filename;

        await loadFileList();

        await openFile(filename);

        setStatus("New document created");


    } catch (error) {

        setStatus(error.message);

    }

}


// --------------------------------------------------
// Event handlers
// --------------------------------------------------

saveButton.addEventListener(
    "click",
    saveFile
);

newButton.addEventListener(
    "click",
    createNewFile
);

fileSelect.addEventListener(
    "change",
    event => {

        openFile(event.target.value);

    }
);


// --------------------------------------------------
// Keyboard shortcuts
// --------------------------------------------------

window.addEventListener("keydown", event => {

    if (

        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "s"

    ) {

        event.preventDefault();

        saveFile();

    }

});


// --------------------------------------------------
// Application startup
// --------------------------------------------------

async function startApplication() {

    initializeEditor(
        "# Welcome\n\nStart writing Markdown here."
    );

    await loadFileList();

    await openFile("welcome.md");

}


startApplication();
