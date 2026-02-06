import { Circle, Code, makeScene2D } from "@motion-canvas/2d";
import { all, createRef, waitFor } from "@motion-canvas/core";
import {
    c_highlighter,
    java_highlighter,
    python_highlighter,
} from "../tree-sitter-stuff";

export default makeScene2D(function* (view) {
    const coderef = createRef<Code>();

    view.add(<Code ref={coderef} highlighter={c_highlighter} />);

    coderef().code.append(`\
#include <stdio.h>

int main(void) {
    printf("Hello, world!\\n"); foo();
}`);
    // Tree sitter is error tolerant enough that a missing semicolon is fine
    yield* coderef().code.insert([3, 0], "    int x = 1 + 1\n", 1);
    yield* coderef().code.insert([4, 0], "    int y = x * 2;\n", 1);
    yield* coderef().code.insert([5, 30], "\n   ", 1);
    yield* coderef().code.insert([3, 17], ";", 1);
    yield* coderef().code.insert([6, 8], "a", 1);
    yield* coderef().code.insert([7, 0], '    foo("y = %d\\n",y);\n', 1);
    yield* coderef().code.replace(
        [
            [7, 4],
            [7, 7],
        ],
        "printf",
        1,
    );

    yield* waitFor(2);

    coderef().highlighter(java_highlighter);
    yield* coderef().code.remove(
        [
            [0, 0],
            [0, 19],
        ],
        1,
    );
    yield* all(
        coderef().code.insert([0, 0], "public class Main {", 1),
        coderef().code.insert([8, 0], "}", 1),
    );

    yield* all(
        ...[1, 2, 3, 4, 5, 6, 7].map((num) =>
            coderef().code.insert([num, 0], "    ", 1),
        ),
    );

    yield* coderef().code.replace(
        [
            [1, 4],
            [1, 7],
        ],
        "public static void",
        1,
    );
    yield* coderef().code.replace(
        [
            [1, 28],
            [1, 32],
        ],
        "String[] args",
        1,
    );

    yield* all(
        ...coderef()
            .findAllRanges("printf")
            .map((range) =>
                coderef().code.replace(range, "System.out.printf", 1),
            ),
    );

    yield* waitFor(2);
    coderef().highlighter(python_highlighter);

    yield* all(...coderef().findAllRanges(";").map(semi => coderef().code.remove(semi, 1)))
    
    yield* all(
        coderef().code.remove(
            [
                [0, 0],
                [0, 20],
            ],
            1,
        ),
        coderef().code.remove(
            [
                [1, 0],
                [1, 45],
            ],
            1,
        ),
        coderef().code.remove(
            [
                [6, 40],
                [8, 6],
            ],
            1,
        ),
    );

    yield* all(
        ...coderef()
            .findAllRanges(/^\s+/gm)
            .map((tab) => coderef().code.remove(tab, 1)),
    );

    yield* all(
        ...coderef()
            .findAllRanges("int ")
            .map((type_decl) => coderef().code.remove(type_decl, 1)),
    );
    yield* all(
        ...coderef()
            .findAllRanges("System.out.")
            .map((print_call) => coderef().code.remove(print_call, 1)),
        ...coderef()
            .findAllRanges("(?<=print)f")
            .map((print_call) => coderef().code.remove(print_call, 1)),
    );
    
    yield* all(...coderef().findAllRanges("\\\\n").map(newline => coderef().code.remove(newline, 1)))
    yield* coderef().code.replace([[4, 0], [4, 17]], "printf(f\"y = {y}\")", 1)
    yield* waitFor(1)
});
