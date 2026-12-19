/**
 * Block argument types
 * @enum {string}
 */
const ArgumentType = {
    /**
     * Numeric value with angle picker
     */
    ANGLE: 'angle',

    /**
     * Boolean value with hexagonal placeholder
     */
    BOOLEAN: 'Boolean',

    /**
     * Numeric value with color picker
     */
    COLOR: 'color',

    /**
     * Numeric value with text field
     */
    NUMBER: 'number',

    /**
     * String value with text field
     */
    STRING: 'string',

    /**
     * String value with matrix field
     */
    MATRIX: 'matrix',

    /**
     * MIDI note number with note picker (piano) field
     */
    NOTE: 'note',

    /**
     * Inline image on block (as part of the label)
     */
    IMAGE: 'image',

    /**
     * Name of costume in the current target
     */
    COSTUME: 'costume',

    /**
     * Name of sound in the current target
     */
    SOUND: 'sound',

    // ── PenguinMod extension types ──────────────────────────────────────

    /**
     * pm: creates an input with n x,y coordinate pairs
     */
    POLYGON: 'polygon',

    /**
     * pm: creates a user-defined DOM input (custom field)
     */
    CUSTOM: 'custom',

    /**
     * pm: Variable menu
     * @deprecated Not fully functional yet
     */
    VARIABLE: 'variable',

    /**
     * pm: List menu
     * @deprecated Not fully functional yet
     */
    LIST: 'list',

    /**
     * pm: Broadcast menu
     * @deprecated Not fully functional yet
     */
    BROADCAST: 'broadcast',

    /**
     * pm: Vertical separator between block arguments
     */
    SEPERATOR: 'seperator'
};

module.exports = ArgumentType;
