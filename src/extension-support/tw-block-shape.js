// Use the constants instead of manually redefining them again
const ScratchBlocksConstants = require('../engine/scratch-blocks-constants');

/**
 * Types of block shapes
 * @enum {number}
 */
const BlockShape = {
    /**
     * Output shape: hexagonal (booleans/predicates).
     */
    HEXAGONAL: ScratchBlocksConstants.OUTPUT_SHAPE_HEXAGONAL,

    /**
     * Output shape: rounded (numbers).
     */
    ROUND: ScratchBlocksConstants.OUTPUT_SHAPE_ROUND,

    /**
     * Output shape: squared (any/all values; strings).
     */
    SQUARE: ScratchBlocksConstants.OUTPUT_SHAPE_SQUARE,

    // ── PenguinMod shapes ──────────────────────────────────────────────

    /** pm: leaf shape (vectors) */
    LEAF: ScratchBlocksConstants.OUTPUT_SHAPE_LEAF,

    /** pm: plus shape (objects/class instances) */
    PLUS: ScratchBlocksConstants.OUTPUT_SHAPE_PLUS,

    /** pm: octagonal shape (Scratch targets) */
    OCTAGONAL: ScratchBlocksConstants.OUTPUT_SHAPE_OCTAGONAL,

    /** pm: bumped shape (BigInt) */
    BUMPED: ScratchBlocksConstants.OUTPUT_SHAPE_BUMPED,

    /** pm: indented shape (Symbols) */
    INDENTED: ScratchBlocksConstants.OUTPUT_SHAPE_INDENTED,

    /** pm: scrapped shape (Maps) */
    SCRAPPED: ScratchBlocksConstants.OUTPUT_SHAPE_SCRAPPED,

    /** pm: arrow shape (Sets) */
    ARROW: ScratchBlocksConstants.OUTPUT_SHAPE_ARROW,

    /** pm: ticket shape (Dates) */
    TICKET: ScratchBlocksConstants.OUTPUT_SHAPE_TICKET
};

module.exports = BlockShape;
