/**
 * These constants are copied from scratch-blocks/core/constants.js
 * @TODO find a way to require() these straight from scratch-blocks... maybe make a scratch-blocks/dist/constants.js?
 * @readonly
 * @enum {int}
 */
const ScratchBlocksConstants = {
    /**
     * ENUM for output shape: hexagonal (booleans/predicates).
     * @const
     */
    OUTPUT_SHAPE_HEXAGONAL: 1,

    /**
     * ENUM for output shape: rounded (numbers).
     * @const
     */
    OUTPUT_SHAPE_ROUND: 2,

    /**
     * ENUM for output shape: squared (any/all values; strings).
     * @const
     */
    OUTPUT_SHAPE_SQUARE: 3,

    // ── PenguinMod block shapes (must match PenguinMod-Blocks/core/constants.js) ──

    /** pm: leaf shape (vectors) */
    OUTPUT_SHAPE_LEAF: 4,

    /** pm: plus shape (objects/class instances) */
    OUTPUT_SHAPE_PLUS: 5,

    /** pm: octagonal shape (Scratch targets) */
    OUTPUT_SHAPE_OCTAGONAL: 6,

    /** pm: bumped shape (BigInt) */
    OUTPUT_SHAPE_BUMPED: 7,

    /** pm: indented shape (Symbols) */
    OUTPUT_SHAPE_INDENTED: 8,

    /** pm: scrapped shape (Maps) */
    OUTPUT_SHAPE_SCRAPPED: 9,

    /** pm: arrow shape (Sets) */
    OUTPUT_SHAPE_ARROW: 10,

    /** pm: ticket shape (Dates) */
    OUTPUT_SHAPE_TICKET: 11
};

module.exports = ScratchBlocksConstants;
