const test = require('tap').test;
const Motion = require('../../src/blocks/scratch3_motion');
const Runtime = require('../../src/engine/runtime');
const Sprite = require('../../src/sprites/sprite.js');
const RenderedTarget = require('../../src/sprites/rendered-target.js');

test('getPrimitives', t => {
    const rt = new Runtime();
    const motion = new Motion(rt);
    t.type(motion.getPrimitives(), 'object');
    t.type(motion.getPrimitives().motion_turnrightaroundxy, 'function');
    t.type(motion.getPrimitives().motion_turnleftaroundxy, 'function');
    t.type(motion.getPrimitives().motion_ifonxybounce, 'function');
    t.end();
});

test('turn around an XY point', t => {
    const rt = new Runtime();
    const motion = new Motion(rt);
    const target = {
        x: 10,
        y: 0,
        setXY: function (x, y) {
            this.x = x;
            this.y = y;
        }
    };

    motion.turnLeftAround({DEGREES: 90, X: 0, Y: 0}, {target});
    t.equal(Math.round(target.x), 0);
    t.equal(Math.round(target.y), 10);
    motion.turnRightAround({DEGREES: 90, X: 0, Y: 0}, {target});
    t.equal(Math.round(target.x), 10);
    t.equal(Math.round(target.y), 0);
    t.end();
});

test('bounce when touching an XY point', t => {
    const motion = new Motion(new Runtime());
    const target = {
        x: 0,
        y: 0,
        direction: 270,
        getBounds: () => ({left: -5, right: 5, bottom: -5, top: 5}),
        setDirection: function (direction) {
            this.direction = direction;
        },
        keepInFence: function (x, y) {
            return [x, y];
        },
        setXY: function () {}
    };

    motion.ifOnXYBounce({X: -5, Y: 0}, {target});
    t.equal(target.direction, 90);
    motion.ifOnXYBounce({X: -6, Y: 0}, {target});
    t.equal(target.direction, 90);
    t.end();
});

test('Coordinates have limited precision', t => {
    const rt = new Runtime();
    const motion = new Motion(rt);
    const sprite = new Sprite(null, rt);
    const target = new RenderedTarget(sprite, rt);
    const util = {target};

    motion.goToXY({X: 0.999999999, Y: 0.999999999}, util);

    t.equals(motion.getX({}, util), 1);
    t.equals(motion.getY({}, util), 1);
    t.end();
});

test('point towards from uses both coordinate pairs', t => {
    const rt = new Runtime();
    const motion = new Motion(rt);
    const sprite = new Sprite(null, rt);
    const target = new RenderedTarget(sprite, rt);

    target.setXY(0, -10);
    motion.pointTowards_xyfrom({X: 10, Y: 10, FROMX: 0, FROMY: 0}, {target});

    t.equal(target.direction, 45);
    t.end();
});
