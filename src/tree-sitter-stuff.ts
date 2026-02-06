import { Language, Parser } from "web-tree-sitter";
import { TreeSitterHighlighter } from "./TreeSitterHighlighter";

// Globally initializes the whole library
await Parser.init()

// Tiny theme based on JetBrains New Dark
export const theme = {
    keyword: "#cf8e6d",
    type: "#6fafbd",
    constant: "#c77dbb",
    string: "#6aab73",
    number: "#2aacb8",
    comment: "#7a7e85",
    call: "#56a8f5",
    default: "#bbbbbb"
};

/*  
    Parsers are compiled as webassembly.
    Tree-sitter uses C codegen to create specific parsers for every grammar,
        rather than just passing it through a generic parser.
        This allows them to run much faster because
         1. tree-sitter can optimize based on certain patterns, e.g. building a DFA when possible
         2. C compilers can optimize the entire parser even further
        It's slightly more work to use, but in the end it's way simpler
        
    These files have to be in your `public/` directory, since vite has to be able to find them.
*/
export const c_parser = await Language.load("tree-sitter-grammars/tree-sitter-c.wasm");
export const java_parser = await Language.load("tree-sitter-grammars/tree-sitter-java.wasm");
export const python_parser = await Language.load("tree-sitter-grammars/tree-sitter-python.wasm");

/*  
    Queries are written in Scheme. They replace the need for "scopes" by allowing
      you to directly traverse the AST with real code
      
    I recommend experimenting with `tree-sitter playground` when writing your own
    
    All of these are minimal, and missing plenty of cases. 
    I tend to just add queries as I need them, feel free to expand these
    
    Names following `@`s are "output names", 
      they're the names that tree sitter will emit when matching a query.
      Use them (excluding the `@`) in your theme to do highlighting.
*/
export const c_query = `["struct" "return" "while" "_Generic" "#define" "if" "#include"] @keyword
(struct_specifier name: (type_identifier) @type)
(declaration type: (type_identifier) @type)
(field_declaration (sized_type_specifier (primitive_type)) @keyword )
(field_identifier) @constant
(primitive_type) @keyword
(number_literal) @number
(call_expression function: (identifier) @call)
(function_declarator declarator: (identifier) @call)
(string_literal) @string
(system_lib_string) @string
(type_qualifier) @keyword
(preproc_function_def name:(identifier) @call)
(comment) @comment
(null) @constant
(identifier (#match? @constant "[A-Z0-9]+")) @constant`

export const python_query = `["def" "return" "while" "as" "with" "class" "pass"] @keyword
(function_definition name: (identifier) @call)
(call function: (identifier) @call)
(attribute attribute: (identifier) @call)
(comment) @comment
[(integer) (float)] @number
(class_definition name: (identifier) @type)
(string) @string`

export const java_query = `["public" "static" "throws" "new" "try" "while" "return" "class"] @keyword
(object_creation_expression type: (type_identifier) @call)
(type_identifier) @type
(class_declaration name: (identifier) @type)
(method_declaration name: (identifier) @call)
(method_invocation name:(identifier) @call)
[(integral_type) (floating_point_type) (void_type)] @keyword
(string_literal) @string
(escape_sequence) @constant
(null_literal) @constant
[(line_comment) (block_comment)] @comment`

// These are the actual highlighters that you plug into Code elements
export const c_highlighter = new TreeSitterHighlighter(
    c_parser,
    c_query,
    theme
);

export const java_highlighter = new TreeSitterHighlighter(
    java_parser,
    java_query,
    theme
);

export const python_highlighter = new TreeSitterHighlighter(
    python_parser,
    python_query,
    theme
);
