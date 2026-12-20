/**
 * PenguinMod serialization compatibility patches for Turbo-IDE.
 *
 * When loading a PenguinMod project (.sb3 / .pmp), extension IDs that
 * PenguinMod has deprecated, renamed, or merged into core blocks need to be
 * mapped to the equivalent IDs that Turbo-IDE recognises.  This module also
 * redirects bare IDs (no URL) to known CDN URLs for extensions that exist in
 * PM's community gallery but are not built in to Turbo-IDE.
 */

const log = require('../util/log');

// ---------------------------------------------------------------------------
// 1.  ID → built-in ID remap
//     Keys:   original PM extension ID stored in the project file
//     Values: replacement ID that Turbo-IDE's ExtensionManager will find
// ---------------------------------------------------------------------------
const BUILTIN_ID_REMAP = {
    // jwUnite blocks were migrated to core in a later PM version.
    // The serializer in pm-sb3.js deletes the jwUnite ID entirely and
    // rewrites opcodes; we keep this entry so stale projects still resolve.
    // (The opcode-level rewrite in parseScratchObject handles the rest.)

    // scratchLab_animatedText is registered as both "text" and "scratchLabAnimatedText"
    scratchLab_animatedText: 'scratchLabAnimatedText',

    // PenguinMod extension IDs whose getInfo().id differs from builtinExtensions keys
    theshovelcanvaseffects: 'theshovelCanvasEffects',
    tempVars: 'gsaTempVars',
    newCanvas: 'gsaCanvas',
    colors: 'gsaColorUtils',
    canvas: 'gsaObjectVars',
    shovelColorPicker: 'theshovelColorPicker',
    shovelcss: 'theshovelCustomStyles',
    shovellzcompresss: 'theshovelLzString',
    profanityAPI: 'theshovelProfanity',
    SPjavascriptV2: 'spJavascriptV2',
    oddMessage: 'silvxrcatOddMessages',
    Gamepad: 'gamepadExtension',
    xeltallivclipblend: 'xelttalivClippingBlending',
    iygPerlin: 'iygPerlinNoise',
    lmsTempVars2: 'lilyTempVars2',
    lmsutilsblocks: 'lmsUtilsBlocks'
};

// ---------------------------------------------------------------------------
// 2.  ID → fallback URL for extensions that are NOT built in to Turbo-IDE
//     but are available from a known public CDN.
// ---------------------------------------------------------------------------
const FALLBACK_URLS = {
    // SharkPool gallery (rerouted from vercel to GitHub Pages, matching
    // the same rewrite in PenguinMod-Vm's extension-manager)
    // Format: 'extensionID': 'https://...'

    // face-sensing from Scratch Lab
    faceSensing: 'https://extensions.turbowarp.org/lab/face-sensing.js',

    // dt_cameracontrols – community camera extension
    dt_cameracontrols: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/Camera-Controls.js',

    // fr_3d
    fr_3d: 'https://sharkpool-sp.github.io/SharkPools-Extensions/extension-code/fr_3d.js'
};

// ---------------------------------------------------------------------------
// 3.  jwUnite opcode rewrite table
//     Applied by patchBlocks() during deserialization, mirroring what
//     PenguinMod-Vm's sb3.js does at load time.
// ---------------------------------------------------------------------------
const JW_UNITE_REMAP = {
    jwUnite_always: 'event_always',
    jwUnite_whenanything: 'event_whenanything',
    jwUnite_getspritewithattrib: 'sensing_getspritewithattrib',
    jwUnite_backToGreenFlag: 'control_backToGreenFlag',
    jwUnite_trueBoolean: 'operator_trueBoolean',
    jwUnite_falseBoolean: 'operator_falseBoolean',
    jwUnite_randomBoolean: 'operator_randomBoolean',
    jwUnite_mobile: 'sensing_mobile',
    jwUnite_thing_is_text: 'sensing_thing_is_text',
    jwUnite_thing_is_number: 'sensing_thing_is_number',
    jwUnite_if_return_else_return: 'control_if_return_else_return',
    jwUnite_indexOfTextInText: 'operator_indexOfTextInText',
    jwUnite_regextest: 'sensing_regextest',
    jwUnite_regexmatch: 'operator_regexmatch',
    jwUnite_replaceAll: 'operator_replaceAll',
    jwUnite_getLettersFromIndexToIndexInText: 'operator_getLettersFromIndexToIndexInText',
    jwUnite_readLineInMultilineText: 'operator_readLineInMultilineText',
    jwUnite_newLine: 'operator_newLine',
    jwUnite_stringify: 'operator_stringify',
    jwUnite_lerpFunc: 'operator_lerpFunc',
    jwUnite_advMath: 'operator_advMath',
    jwUnite_constrainnumber: 'operator_constrainnumber'
};

// ---------------------------------------------------------------------------
// 4.  operators opcode prefix fix (PM had 'operators_' instead of 'operator_')
// ---------------------------------------------------------------------------
const OPERATOR_PREFIX_FIX = {
    operators_expandablejoininputs: 'operator_expandablejoininputs'
};

// ---------------------------------------------------------------------------
// griffpatch box2d ID → TurboWarp URL redirect
// ---------------------------------------------------------------------------
const GRIFFPATCH_URL = 'https://extensions.turbowarp.org/box2d.js';

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Remap extension IDs in-place, using BUILTIN_ID_REMAP and FALLBACK_URLS.
 * Called by VirtualMachine._loadExtensions before iterating the ID list.
 *
 * @param {string[]|Set<string>} extensionIDs
 * @param {Map<string, string>} extensionURLs  mutable — may gain new entries
 * @returns {string[]} patched ID array
 */
const patchExtensionIDs = function (extensionIDs, extensionURLs) {
    const ids = Array.from(extensionIDs);
    const result = [];

    for (const id of ids) {
        // griffpatch → TurboWarp box2d
        if (id === 'griffpatch') {
            if (!extensionURLs.has('griffpatch')) {
                extensionURLs.set('griffpatch', GRIFFPATCH_URL);
            }
            result.push('griffpatch');
            continue;
        }

        // Built-in ID remap
        const remapped = BUILTIN_ID_REMAP[id];
        if (remapped) {
            log.log(`pm-extension-patches: remapping '${id}' → '${remapped}'`);
            result.push(remapped);
            continue;
        }

        // Fallback URL for community extensions not built in
        if (!extensionURLs.has(id) && FALLBACK_URLS[id]) {
            extensionURLs.set(id, FALLBACK_URLS[id]);
        }

        result.push(id);
    }

    return result;
};

/**
 * Rewrite block opcodes inside a parsed target's blocks object.
 * Handles jwUnite migration and operators prefix fix.
 * Mutates `blocks` in place.
 *
 * @param {object} blocks  raw blocks object from deserialized JSON
 */
const patchBlocks = function (blocks) {
    if (!blocks || typeof blocks !== 'object') return;

    for (const id of Object.keys(blocks)) {
        const block = blocks[id];
        if (!block || Array.isArray(block) || typeof block.opcode !== 'string') continue;

        if (block.opcode === 'procedures_return' && block.inputs &&
            Object.prototype.hasOwnProperty.call(block.inputs, 'return')) {
            if (!Object.prototype.hasOwnProperty.call(block.inputs, 'VALUE')) {
                block.inputs.VALUE = block.inputs.return;
            }
            delete block.inputs.return;
        }

        // jwUnite 1-to-1 opcode remap
        const jwRemapped = JW_UNITE_REMAP[block.opcode];
        if (jwRemapped) {
            block.opcode = jwRemapped;
            // sensing_regextest / operator_regexmatch need an extra 'regrule' input
            if (block.opcode === 'sensing_regextest' || block.opcode === 'operator_regexmatch') {
                if (!block.inputs.regrule) {
                    block.inputs.regrule = [1 /* INPUT_SAME_BLOCK_SHADOW */, [10 /* TEXT_PRIMITIVE */, 'g']];
                }
            }
            continue;
        }

        // operators prefix fix
        const opFix = OPERATOR_PREFIX_FIX[block.opcode];
        if (opFix) {
            block.opcode = opFix;
        }
    }
};

module.exports = {patchExtensionIDs, patchBlocks};
