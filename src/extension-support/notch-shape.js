/**
 * Types of block notch/nub shapes.
 * Ported from PenguinMod-Vm for PenguinMod extension compatibility.
 * @enum {string}
 */
const NotchShape = {
    /** Notch shape: switch-case. */
    SWITCH: 'switchCase',

    /** Notch shape: hexagonal (booleans/predicates). */
    HEXAGON: 'hexagon',

    /** Notch shape: rounded (numbers/strings). */
    ROUND: 'round',

    /** Notch shape: squared (arrays/buffers). */
    SQUARE: 'square',

    // ── PenguinMod notch shapes ───────────────────────────────────────

    /** pm: leaf (vectors). */
    LEAF: 'leaf',

    /** pm: plus (objects/class instances). */
    PLUS: 'plus',

    /** pm: octagonal (Scratch targets). */
    OCTAGONAL: 'octagonal',

    /** pm: bumped (BigInt). */
    BUMPED: 'bumped',

    /** pm: indented (Symbols). */
    INDENTED: 'indented',

    /** pm: scrapped (Maps). */
    SCRAPPED: 'scrapped',

    /** pm: arrow (Sets). */
    ARROW: 'arrow',

    /** pm: ticket (Dates). */
    TICKET: 'ticket',

    /** pm: jigsaw. */
    JIGSAW: 'jigsaw',

    /** pm: inverted. */
    INVERTED: 'inverted',

    /** pm: pincer. */
    PINCER: 'pincer'
};

module.exports = NotchShape;
