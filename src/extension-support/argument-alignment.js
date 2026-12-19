/**
 * Types of argument alignments within a block.
 * Ported from PenguinMod-Vm for PenguinMod extension compatibility.
 * @enum {string|null}
 */
const ArgumentAlignment = {
    /** Default alignment (let the renderer decide). */
    DEFAULT: null,

    /** Left alignment (usually the default). */
    LEFT: 'LEFT',

    /** Center alignment (used by variable getter blocks). */
    CENTER: 'CENTRE',

    /** Right alignment (used by loop indicators). */
    RIGHT: 'RIGHT'
};

module.exports = ArgumentAlignment;
