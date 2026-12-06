const test = require('tap').test;
const EditingCommands = require('../../src/editing/commands');

const makeRuntime = () => {
    const defaults = {
        'default-bitmap': {assetId: 'default-bitmap', dataFormat: 'png', data: new Uint8Array([7, 7, 7])},
        'default-vector': {assetId: 'default-vector', dataFormat: 'svg', data: new Uint8Array([8, 8, 8])}
    };
    return {
        storage: {
            AssetType: {ImageVector: {runtimeFormat: 'svg'}, ImageBitmap: {runtimeFormat: 'png'}},
            defaultAssetId: {ImageVector: 'default-vector', ImageBitmap: 'default-bitmap'},
            get: id => defaults[id] || null
        },
        targets: []
    };
};

const makeCommands = () => {
    const vm = {runtime: makeRuntime(), extensionManager: {}};
    return new EditingCommands(vm);
};

const costume = overrides => Object.assign({
    name: 'costume',
    assetId: 'live',
    dataFormat: 'png',
    md5: 'live.png',
    asset: {assetId: 'live', dataFormat: 'png', data: new Uint8Array([1, 2, 3])}
}, overrides);

test('a broken costume with non-binary data and a valid live asset drops the broken record', t => {
    const commands = makeCommands();
    const live = costume();
    const target = {sprite: {costumes: [Object.assign(live, {
        broken: {asset: {assetId: 'broken', dataFormat: 'png', data: {}}}
    })], sounds: []}};
    commands.repairTargetAssets(target);
    t.equal(target.sprite.costumes[0].broken, undefined, 'broken record removed');
    t.equal(target.sprite.costumes[0].asset, live.asset, 'valid live asset kept');
    t.equal(target.sprite.costumes[0].md5, 'live.png', 'md5 unchanged');
    t.end();
});

test('a costume whose live asset is non-binary is replaced by the runtime default', t => {
    const commands = makeCommands();
    const target = {sprite: {costumes: [costume({
        assetId: 'bad',
        md5: 'bad.png',
        asset: {assetId: 'bad', dataFormat: 'png', data: {0: 1}}
    })], sounds: []}};
    commands.repairTargetAssets(target);
    const item = target.sprite.costumes[0];
    t.equal(item.asset.assetId, 'default-bitmap', 'default asset substituted');
    t.equal(item.md5, 'default-bitmap.png', 'md5 points at the default');
    t.same(Array.from(item.asset.data), [7, 7, 7], 'default bytes are binary');
    t.end();
});

test('a broken vector costume with non-binary data uses the vector default', t => {
    const commands = makeCommands();
    const target = {sprite: {costumes: [costume({
        assetId: 'bad',
        dataFormat: 'svg',
        md5: 'bad.svg',
        asset: {assetId: 'bad', dataFormat: 'svg', data: {}},
        broken: {asset: {assetId: 'bad', dataFormat: 'svg', data: {}}}
    })], sounds: []}};
    commands.repairTargetAssets(target);
    const item = target.sprite.costumes[0];
    t.equal(item.asset.assetId, 'default-vector', 'vector default substituted');
    t.equal(item.md5, 'default-vector.svg');
    t.equal(item.broken, undefined, 'broken record removed');
    t.end();
});

test('a valid costume is left untouched', t => {
    const commands = makeCommands();
    const original = costume();
    const target = {sprite: {costumes: [original], sounds: []}};
    commands.repairTargetAssets(target);
    t.equal(target.sprite.costumes[0].asset, original.asset, 'asset unchanged');
    t.equal(target.sprite.costumes[0].md5, 'live.png', 'md5 unchanged');
    t.equal(target.sprite.costumes[0].broken, undefined, 'no broken record invented');
    t.end();
});

test('a sound with non-binary data is left untouched (no default exists)', t => {
    const commands = makeCommands();
    const sound = {name: 'sound', assetId: 's', dataFormat: 'wav', md5: 's.wav',
        asset: {assetId: 's', dataFormat: 'wav', data: {}}};
    const target = {sprite: {costumes: [], sounds: [sound]}};
    commands.repairTargetAssets(target);
    t.equal(target.sprite.sounds[0].asset, sound.asset, 'sound asset unchanged');
    t.equal(target.sprite.sounds[0].md5, 's.wav', 'sound md5 unchanged');
    t.end();
});