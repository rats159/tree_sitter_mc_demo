import { CodeHighlighter, HighlightResult } from "@motion-canvas/2d";
import { Language, Parser, Query, QueryCapture, Tree } from "web-tree-sitter";

export class TreeSitterHighlighter implements CodeHighlighter<Tree> {
    private parser: Parser|null = null
    private language: Language
    private query: Query
    private theme: Record<string, string>
    
    public constructor(language: Language, query: string, theme: Record<string, string>) {
        this.language = language
        this.query = new Query(language, query)
        this.theme = theme
    }
    
    
    initialize(): boolean {
        if (this.parser != null) {
            return true
        }
        
        this.parser = new Parser()
        this.parser.setLanguage(this.language)
        
        return true
    }
    
    prepare(code: string): Tree {
        return this.parser.parse(code);
    }
    
    highlight(index: number, cache: Tree): HighlightResult {        
        const caps = this.query.captures(cache.rootNode, {
            startIndex: index,
            matchLimit: 1
        })
        
        let cap = caps.filter(c => c.node.startIndex == index)[0]
        
        if (cap == undefined) {
            return {
                color: this.theme["default"],
                skipAhead: 1
            }
        }
        
        return {
            color: this.theme[cap.name],
            skipAhead: cap.node.text.length
        }
    }
    
    tokenize(code: string): string[] {
        throw new Error("Method not implemented.");
    }
    
}