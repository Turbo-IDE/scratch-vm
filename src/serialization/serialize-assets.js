const log = require('../util/log');
const normalizeAssetData = require('../util/normalize-asset-data');

/**
 * Whether asset data is a type the ZIP serializer accepts.
 * @param {*} data Asset contents
 * @returns {boolean} True when serializable
 */
const isSupportedAssetData = data => {
    try {
        normalizeAssetData(data, 'probe');
        return true;
    } catch (e) {
        return false;
    }
};

/**
 * The runtime's default asset for an asset's type, used as a safe stand-in
 * when a broken costume's original asset holds non-binary data.
 * @param {Runtime} runtime The runtime
 * @param {object} asset The offending asset
 * @returns {object|null} A default asset, or null
 */
const defaultAssetFor = (runtime, asset) => {
    const storage = runtime.storage;
    if (!storage || !storage.defaultAssetId) return null;
    const isVector = asset && asset.assetType &&
        asset.assetType.runtimeFormat === storage.AssetType.ImageVector.runtimeFormat;
    const id = isVector ? storage.defaultAssetId.ImageVector : storage.defaultAssetId.ImageBitmap;
    return id ? storage.get(id) : null;
};

/**
 * Serialize all the assets of the given type ('sounds' or 'costumes')
 * in the provided runtime into an array of file descriptors.
 * A file descriptor is an object containing the name of the file
 * to be written and the contents of the file, the serialized asset.
 * @param {Runtime} runtime The runtime with the assets to be serialized
 * @param {string} assetType The type of assets to be serialized: 'sounds' | 'costumes'
 * @param {string=} optTargetId Optional target id to serialize assets for
 * @returns {Array<object>} An array of file descriptors for each asset
 */
const serializeAssets = function (runtime, assetType, optTargetId) {
    const targets = optTargetId ? [runtime.getTargetById(optTargetId)] : runtime.targets;
    const assetDescs = [];
    for (let i = 0; i < targets.length; i++) {
        const currTarget = targets[i];
        if (!currTarget || !currTarget.sprite) continue;
        const currAssets = currTarget.sprite[assetType];
        for (let j = 0; j < currAssets.length; j++) {
            const currAsset = currAssets[j];
            let asset = currAsset.broken ? currAsset.broken.asset : currAsset.asset;
            if (asset && !isSupportedAssetData(asset.data)) {
                // A broken costume keeps its original asset, which can hold
                // non-binary data (e.g. a plain object) when decoding failed.
                // Never let that crash the whole save: substitute the costume's
                // live (default) asset, or the runtime default, and record why.
                log.warn(
                    `Cannot save asset '${asset.assetId}.${asset.dataFormat}': unsupported asset data ` +
                    `${Object.prototype.toString.call(asset.data)}; substituting default asset`
                );
                const live = currAsset.asset;
                asset = live && isSupportedAssetData(live.data) ? live : defaultAssetFor(runtime, asset);
            }
            if (asset) {
                // Serialize asset if it exists, otherwise skip
                assetDescs.push({
                    fileName: `${asset.assetId}.${asset.dataFormat}`,
                    fileContent: asset.data
                });
            }
        }
    }
    return assetDescs;
};

/**
 * Serialize all the sounds in the provided runtime or, if a target id is provided,
 * in the specified target into an array of file descriptors.
 * A file descriptor is an object containing the name of the file
 * to be written and the contents of the file, the serialized sound.
 * @param {Runtime} runtime The runtime with the sounds to be serialized
 * @param {string=} optTargetId Optional targetid for serializing sounds of a single target
 * @returns {Array<object>} An array of file descriptors for each sound
 */
const serializeSounds = function (runtime, optTargetId) {
    return serializeAssets(runtime, 'sounds', optTargetId);
};

/**
 * Serialize all the costumes in the provided runtime into an array of file
 * descriptors. A file descriptor is an object containing the name of the file
 * to be written and the contents of the file, the serialized costume.
 * @param {Runtime} runtime The runtime with the costumes to be serialized
 * @param {string} optTargetId Optional targetid for serializing costumes of a single target
 * @returns {Array<object>} An array of file descriptors for each costume
 */
const serializeCostumes = function (runtime, optTargetId) {
    return serializeAssets(runtime, 'costumes', optTargetId);
};

module.exports = {
    serializeSounds,
    serializeCostumes
};
