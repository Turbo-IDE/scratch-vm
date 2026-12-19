const ArgumentType = require('./argument-type');
const BlockType = require('./block-type');
const BlockShape = require('./tw-block-shape');
const TargetType = require('./target-type');
const ArgumentAlignment = require('./argument-alignment');
const NotchShape = require('./notch-shape');
const ReporterScope = require('./reporter-scope');
const {ReturnType} = require('../compiler/enums.js');
const Cast = require('../util/cast');
const Clone = require('../util/clone');
const Color = require('../util/color');
const external = require('./tw-external');

const Scratch = {
    ArgumentType,
    BlockType,
    BlockShape,
    TargetType,
    ArgumentAlignment,
    NotchShape,
    ReporterScope,
    // The type a compiled block reports, declared with `returnType`.
    ReturnType,
    Cast,
    Clone,
    Color,
    external
};

module.exports = Scratch;
