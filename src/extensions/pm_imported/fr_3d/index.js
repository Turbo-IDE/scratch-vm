const formatMessage = require('format-message');
const BlockType = require('../../../extension-support/block-type');
const ArgumentType = require('../../../extension-support/argument-type');
const Cast = require('../../../util/cast');
const CANNON = require('./cannon.min.js');
const Icon = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsEAAA7BAbiRa+0AAAN8SURBVHhe7Zq/axRBFMfn/FGJGEuxiCAR0T9C0cJawdNCS6NiIVqYSghYaRErMWqphSYQawWD/hH+AKMkhdpYKBaCIOt7M+9t5vZm9mZn3u2d3HzgZWbuyL4333m7O/v2VCaTyWQyGSmKin0HG2s61EpRLM6bziVqPUj7jUZcgOID9Zj3YJALd54rNffYfORgZIJIOsaUV30CMH/A1kyXcYjSuhCiAngnX+UdtRadU9QxtCbEaARgxkAIKQf16V/HL7IfelTSlhBiAkRNHvlKbZWfYCBrRYh9YBumK8MWalO4QK0su8CmQINVY8Q6mM42KSQyID79favvoXOMOoKnhEQGxE0+nllqRUgV4Bm1bfKIWhFSBejy1rcx8ekvSvIpcPEsddpBNP2RFAFEr8Z1fN7MFtH0R1KupsX6K6Wm99KoCWNw9WeSToGoyccjnv5IrAA6/TsHdX+oDDP9kdSUKq8DwXuBMUp/JPUuUAaF2YC28YU+kAWfAXDPgYKzLYAlEyvANBgHoj7eg84K9iDS434hir/qN3WDuLtMHfMM0MUO+wGugZUxxNI0rXAVdCCIFUwP9hMcbpTKvUJg+uPEr9+nAXD7vFI3TtLA4uhNpd68pYGh8WkS+g89KvsmXsUW4vQJpZbmaOChutsL9bP2TamZKzQwBD82DxKgnLhvFUKoPNP3sHC5d7WR0Im7qPhaAjtjum58AuAz/kPspATjwlcdPnJYqde3aCCAQ3TnXGsF0Lc2R91OhClwDik/VB+AJYRzroPvAofIJMAQYOLabCR9MC4/DsJvgxzkHj1qxk4wDAbLXHWwj+161JwdYIETZ5rvA3aDcaCD4GC26lE4M2B4/AN6NBj2EyFc2k7QJwQHlMo2sDqxBfykCcBwkFITd2ELIehHRoA2ERb4/xNAmCwAtRNLFoDaiSULQO3EkgWgdmLxCfAS/2Bxs3tVj0XBOgCXv4ZYSe4rsbnwCYD1NHx6n11+YYJESwELnfbEATy+LlJwJVlK7IofLIs5iyGI9wsHZX3Q+xLEUfV1rILPZ1mGQ5r4QPAN0v5zNDAEFUabXAPKFeOMePAUR248q1AnOL766vMxCM4sa/J8DNEfU7noeVMDK1Z8erI5JsMXKCmUx1qcNz6KVWP2d2Qjw35LNKxgqq/F2EbxE52RwmKnZlYmk8lkMpnMpKPUP5Vz2qYC+MyLAAAAAElFTkSuQmCC";



/**
 * Class for 3d Physics blocks
 */
class Fr3DBlocks {
    constructor(runtime) {
    /**
     * The runtime instantiating this block package.
     */
    this.runtime = runtime;
    this.CANNON = CANNON
    // Create the Cannon.js world before initializing other properties
    this.world = new this.CANNON.World();

    this._3d = {};
    this.Three = {};

    if (!vm.runtime.ext_jg3d) {
      vm.extensionManager.loadExtensionURL('jg3d')
        .then(() => {
          this._3d = vm.runtime.ext_jg3d;
          this.Three = this._3d.three;
        })
    } else {
      this._3d = vm.runtime.ext_jg3d;
      this.Three = this._3d.three;
    }
  }
    /**
     * metadata for this extension and its blocks.
     * @returns {object} -
     */
    getInfo() {
        return {
            id: 'fr3d',
            name: '3D Physics',
            color1: '#D066FE',
            color2: '#8000BC',
            blockIconURI: Icon,
            blocks: [
                {
                    opcode: 'step',
                    text: 'step simulation',
                    blockType: BlockType.COMMAND,
                },
                {
                    opcode: 'addp',
                    text: 'enable physics for [NAME1]',
                    blockType: BlockType.COMMAND,
                    arguments: {
                        NAME1: { type: ArgumentType.STRING, defaultValue: "Object1" }
                    }
                },
                {
                    opcode: 'rmp',
                    text: 'disable physics for [NAME1]',
                    blockType: BlockType.COMMAND,
                    arguments: {
                        NAME1: { type: ArgumentType.STRING, defaultValue: "Object1" }
                    }
                }
            ]
        };
    }
    createShapeFromGeometry(geometry) {
        if (geometry instanceof this.Three.BufferGeometry) {
            const vertices = geometry.attributes.position.array;
            const indices = [];

            for (let i = 0; i < vertices.length / 3; i++) {
            indices.push(i);
            }

            return new this.CANNON.Trimesh(vertices, indices);
        } else if (geometry instanceof this.Three.Geometry) {
            return new this.CANNON.ConvexPolyhedron(
            geometry.vertices.map((v) => new this.CANNON.Vec3(v.x, v.y, v.z)),
            geometry.faces.map((f) => [f.a, f.b, f.c]),
            );
        } else {
            console.warn('Unsupported geometry type for collision shape creation:', geometry.type);
            return null;
        }
    }

    enablePhysicsForObject(objectName) {
    if (!this._3d.scene) return;
    const object = this._3d.scene.getObjectByName(objectName);
    if (!object || !this._3d.scene) return;

    const shape = this.createShapeFromGeometry(object.geometry);

    if (!shape) {
      console.warn('Failed to create a valid shape for the object:', object.name);
      return;
    }

    const body = new this.CANNON.Body({
      mass: 1, // You might want to adjust mass based on object size/type
    });

    body.addShape(shape);
    this.world.addBody(body); // Add the body to the Cannon.js world

    object.userData.physicsBody = body;
  }

  disablePhysicsForObject(objectName) {
    const object = this._3d.scene.getObjectByName(objectName);
    if (!object || !object.userData || !object.userData.physicsBody) return;

    this.world.removeBody(object.userData.physicsBody); // Remove from world
    delete object.userData.physicsBody;
  }
    step() {
    // Step the Cannon.js world to simulate physics
    this.world.step(1/60); // Update at 60 fps (adjust timestep as needed)

    // Update Three.js object positions and rotations from physics bodies
    this._3d.scene.traverse((object) => {
      if (object.userData && object.userData.physicsBody) {
        object.position.copy(object.userData.physicsBody.position);
        object.quaternion.copy(object.userData.physicsBody.quaternion);
      }
    });
  }
    addp(args) {
        this.enablePhysicsForObject(Cast.toString(args.NAME1))
    }
    
    rmp(args) {
        this.disablePhysicsForObject(Cast.toString(args.NAME1))
    }
}

module.exports = Fr3DBlocks;
