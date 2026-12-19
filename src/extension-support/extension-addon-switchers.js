const log = require('../util/log');
const switches = {};
const parser = new DOMParser();

const defineErrorNoop = msg => {
    log.warn(msg);
    return {
        msg,
        isNoop: true,
        isError: true
    };
};

/**
 * Build switch definitions for all blocks in an extension.
 * @param {string} id Extension ID.
 * @param {Array<object>} blocks Extension block entries.
 * @returns {object} Map of opcode to switch descriptors.
 */
const getExtensionSwitches = function (id, blocks) {
    const extSwitches = {};
    for (const block of blocks) {
        const blockSwitches = block.info.switches;
        if (!blockSwitches) continue;
        const opcode = block.info.opcode;
        extSwitches[opcode] = blockSwitches.map(current => {
            switch (typeof current) {
            case 'object':
                break;
            case 'string':
                current = {opcode: current};
                break;
            default:
                return defineErrorNoop(`${typeof current} disallowed`);
            }

            if (current.isNoop) {
                return {
                    isNoop: true,
                    msg: current.overwriteText ?? block.info.switchText ?? block.info.text
                };
            }

            if (!current.opcode) {
                return defineErrorNoop('No defined opcode');
            }

            const targetBlock = blocks.find(e => e.info.opcode === current.opcode);
            if (!targetBlock) {
                return defineErrorNoop(`Block ${current.opcode} doesn't exist`);
            }

            const createInputs = {};
            const currArgs = current.createArguments ?? {};

            parser.parseFromString(targetBlock.xml, 'text/xml')
                .querySelectorAll(`[type="${targetBlock.json.type}"] > value`)
                .forEach(el => {
                    const name = el.getAttribute('name');
                    if (
                        Boolean(block.info.arguments[name]) &&
                        !(current.remapArguments ?? {})[name]
                    ) return;
                    if (Object.values(current.remapArguments ?? {}).includes(name)) return;

                    const value = (currArgs[name] ?? targetBlock.info.arguments[name].defaultValue ?? '').toString();

                    let shadowType = el.getElementsByTagName('shadow');

                    if (!shadowType.length) { // null input
                        log.log(`Got a null input, ${name}, in ${id}_${current.opcode}`);
                        log.log(shadowType);
                        createInputs[name] = {shadowType: null, value};
                        return;
                    }

                    shadowType = shadowType[0].getAttribute('type');

                    createInputs[name] = {
                        shadowType,
                        value
                    };
                });

            const splitInputs = Object.keys(block.info.arguments)
                .filter(arg =>
                    Boolean(targetBlock.info.arguments[arg]) &&
                    Boolean((current.remapArguments ?? {})[arg]) &&
                    !Object.values(current.remapArguments ?? {}).includes(arg)
                );

            const remapShadowType = {};

            parser.parseFromString(block.xml, 'text/xml')
                .querySelectorAll(`[type="${block.json.type}"] > value`)
                .forEach(el => {
                    let name = el.getAttribute('name');
                    if ((current.remapArguments ?? {})[name]) name = current.remapArguments[name];
                    if (!targetBlock.info.arguments[name]) return;

                    let shadowType = el.querySelector('shadow');
                    if (!shadowType) return;
                    shadowType = shadowType.getAttribute('type');

                    remapShadowType[name] = shadowType;
                });

            parser.parseFromString(targetBlock.xml, 'text/xml')
                .querySelectorAll(`[type="${targetBlock.json.type}"] > value`)
                .forEach(el => {
                    const name = el.getAttribute('name');
                    if (!remapShadowType[name]) return;

                    let shadowType = el.querySelector('shadow');
                    if (!shadowType) return;
                    shadowType = shadowType.getAttribute('type');

                    if (remapShadowType[name] === shadowType) {
                        delete remapShadowType[name];
                        return;
                    }
                    remapShadowType[name] = shadowType;
                });

            return {
                opcode: `${id}_${current.opcode}`,
                msg: current.overwriteText ?? targetBlock.info.switchText ?? targetBlock.info.text,

                mapFieldValues: current.remapMenus ?? {},
                remapInputName: current.remapArguments ?? {},

                createInputs,
                splitInputs,
                remapShadowType
            };
        });
    }
    return extSwitches;
};

/**
 * Collect switch definitions for all loaded extensions in a runtime.
 * @param {object} vmObject Object containing `runtime`.
 * @returns {object} Switch map keyed by extension ID.
 */
const getSwitches = function ({runtime}) {
    for (const ext of runtime._blockInfo) {
        if (ext.id in switches) continue;
        switches[ext.id] = getExtensionSwitches(ext.id, ext.blocks);
    }
    return switches;
};

module.exports = getSwitches;
// eslint-disable-next-line camelcase
module.exports.get_extension_switches = getExtensionSwitches;
module.exports.noopSwitch = {isNoop: true};
