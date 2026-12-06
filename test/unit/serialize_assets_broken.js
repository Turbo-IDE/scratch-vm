const test = require('tap').test;
const {serializeCostumes} = require('../../src/serialization/serialize-assets');

const makeRuntime = target => ({
    storage: {
        AssetType: {
            ImageVector: {runtimeFormat: 'svg'},
            ImageBitmap: {runtimeFormat: 'png'}
        },
        defaultAssetId: {ImageVector: 'default-vector', ImageBitmap: 'default-bitmap'},
        get: id => ({
            assetId: id,
            dataFormat: id === 'default-vector' ? 'svg' : 'png',
            data: new Uint8Array([7, 7, 7])
        })
    },
    targets: [target],
    getTargetById: () => target
});

test('a broken costume with non-binary data serializes the live default asset', t => {
    const target = {sprite: {
        costumes: [{
            broken: {asset: {assetId: 'broken', dataFormat: 'png', data: {}}},
            asset: {assetId: 'live-default', dataFormat: 'png', data: new Uint8Array([9])}}
        ],
        sounds: []
    }};
    const files = serializeCostumes(makeRuntime(target));
    t.equal(files.length, 1, 'one file descriptor');
    t.equal(files[0].fileName, 'live-default.png', 'uses the live default asset');
    t.same(Array.from(files[0].fileContent), [9], 'default bytes are binary');
    t.end();
});

test('a broken costume with non-binary data and no live asset uses the runtime default', t => {
    const target = {sprite: {
        costumes: [{
            broken: {asset: {assetId: 'broken', dataFormat: 'png', data: {}}},
            asset: null
        }],
        sounds: []
    }};
    const files = serializeCostumes(makeRuntime(target));
    t.equal(files.length, 1, 'one file descriptor');
    t.equal(files[0].fileName, 'default-bitmap.png', 'falls back to the runtime default');
    t.same(Array.from(files[0].fileContent), [7, 7, 7]);
    t.end();
});

test('a valid costume still serializes its own bytes', t => {
    const target = {sprite: {
        costumes: [{asset: {assetId: 'real', dataFormat: 'png', data: new Uint8Array([1, 2, 3])}}],
        sounds: []
    }};
    const files = serializeCostumes(makeRuntime(target));
    t.equal(files[0].fileName, 'real.png');
    t.same(Array.from(files[0].fileContent), [1, 2, 3]);
    t.end();
});