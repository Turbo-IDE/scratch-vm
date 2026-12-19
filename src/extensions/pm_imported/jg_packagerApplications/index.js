const BlockType = require('../../../extension-support/block-type');
const ArgumentType = require('../../../extension-support/argument-type');
const Cast = require('../../../util/cast');
const Icon = "data:image/svg+xml;base64,PHN2ZyB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCwwLDYwLDYwIj4NCiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgtMjEwLC0xNTApIj4NCiAgICAgICAgPGcgZGF0YS1wYXBlci1kYXRhPSJ7JnF1b3Q7aXNQYWludGluZ0xheWVyJnF1b3Q7OnRydWV9IiBmaWxsLXJ1bGU9Im5vbnplcm8iIHN0cm9rZS1saW5lY2FwPSJidXR0Ig0KICAgICAgICAgICAgc3Ryb2tlLWxpbmVqb2luPSJtaXRlciIgc3Ryb2tlLW1pdGVybGltaXQ9IjEwIiBzdHJva2UtZGFzaGFycmF5PSIiIHN0cm9rZS1kYXNob2Zmc2V0PSIwIg0KICAgICAgICAgICAgc3R5bGU9Im1peC1ibGVuZC1tb2RlOiBub3JtYWwiPg0KICAgICAgICAgICAgPHBhdGgNCiAgICAgICAgICAgICAgICBkPSJNMjE1LjE1Nzc4LDE2Ni4yNzM2MmwyNC44NDIyMywtMTMuNzI2MzhsMjQuODQyMjIsMTMuNzI2Mzh2MjcuNDUyNzZsLTI0Ljg0MjIyLDEzLjcyNjM4bC0yNC44NDIyMywtMTMuNzI2Mzh6Ig0KICAgICAgICAgICAgICAgIGZpbGw9IiM2NmI4ZmYiIHN0cm9rZT0iIzAwMDAwMCIgc3Ryb2tlLXdpZHRoPSIyIiAvPg0KICAgICAgICAgICAgPHBhdGggZD0iTTIyMy40MDQyOSwxNjkuOTUxMjFsMjQuMzMxODYsLTEyLjQ1Mjk3bDcuMDk4NDksNC4wMTkyM2wtMjMuNjYxODIsMTIuNTg2OTd6IiBmaWxsPSIjZmZmZmZmIg0KICAgICAgICAgICAgICAgIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIwIiAvPg0KICAgICAgICAgICAgPHBhdGggZD0iTTIyMy4yNDEzNSwxNzguNTY1NjZsLTAuMDAwNTksLTguNTc2NTVoNy45MDY1bDAuMDAwODcsMTIuNTk2OHoiIGZpbGw9IiNmZmZmZmYiIHN0cm9rZT0ibm9uZSINCiAgICAgICAgICAgICAgICBzdHJva2Utd2lkdGg9IjAiIC8+DQogICAgICAgICAgICA8cGF0aA0KICAgICAgICAgICAgICAgIGQ9Ik0yMTUuMTU3NzgsMTY2LjI3MzYybDI0Ljg0MjIzLC0xMy43MjYzOGwyNC44NDIyMiwxMy43MjYzOHYyNy40NTI3NmwtMjQuODQyMjIsMTMuNzI2MzhsLTI0Ljg0MjIzLC0xMy43MjYzOHoiDQogICAgICAgICAgICAgICAgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwMDAwIiBzdHJva2Utd2lkdGg9IjIiIC8+DQogICAgICAgIDwvZz4NCiAgICA8L2c+DQo8L3N2Zz48IS0tcm90YXRpb25DZW50ZXI6MjUuODQyMjI1MDAwMDAwMDEzOjI4LjU5NTI1ODU3MjA0NDItLT4=";

class JgPackagerApplicationsBlocks {
    constructor(runtime) {
        /**
         * The runtime instantiating this block package.
         */
        this.runtime = runtime;
    }

    /**
     * metadata for this extension and its blocks.
     * @returns {object}
     */
    getInfo() {
        return {
            id: "jgPackagerApplications",
            name: "Packager Applications",
            color1: "#66b8ff",
            color2: "#5092cc",
            blockIconURI: Icon,
            blocks: [
                {
                    opcode: "isPackaged",
                    blockType: BlockType.BOOLEAN,
                    text: "is packaged?"
                },
                {
                    opcode: "moveWindow",
                    blockType: BlockType.COMMAND,
                    text: "move window to x: [X] y: [Y]",
                    arguments: {
                        X: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        },
                        Y: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: "setX",
                    blockType: BlockType.COMMAND,
                    text: "set window x to [X]",
                    arguments: {
                        X: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: "changeX",
                    blockType: BlockType.COMMAND,
                    text: "change window x by [X]",
                    arguments: {
                        X: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 10
                        }
                    }
                },
                {
                    opcode: "setY",
                    blockType: BlockType.COMMAND,
                    text: "set window y to [Y]",
                    arguments: {
                        Y: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                },
                {
                    opcode: "changeY",
                    blockType: BlockType.COMMAND,
                    text: "change window y by [Y]",
                    arguments: {
                        Y: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 10
                        }
                    }
                },
                {
                    opcode: "windowX",
                    blockType: BlockType.REPORTER,
                    text: "window x"
                },
                {
                    opcode: "windowY",
                    blockType: BlockType.REPORTER,
                    text: "window y"
                },
                "---",
                {
                    opcode: "resizeWindow",
                    blockType: BlockType.COMMAND,
                    text: "set window size to width: [WIDTH] height: [HEIGHT]",
                    arguments: {
                        WIDTH: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 640
                        },
                        HEIGHT: {
                            type: ArgumentType.NUMBER,
                            defaultValue: 360
                        }
                    }
                },
                {
                    opcode: "windowWidth",
                    blockType: BlockType.REPORTER,
                    text: "window width"
                },
                {
                    opcode: "windowHeight",
                    blockType: BlockType.REPORTER,
                    text: "window height"
                },
                "---",
                {
                    opcode: "enableFullscreen",
                    blockType: BlockType.COMMAND,
                    text: "enable fullscreen"
                },
                {
                    opcode: "exitFullscreen",
                    blockType: BlockType.COMMAND,
                    text: "exit fullscreen"
                },
                {
                    opcode: "isFullscreen",
                    blockType: BlockType.BOOLEAN,
                    text: "in fullscreen?"
                },
                {
                    opcode: "screenWidth",
                    blockType: BlockType.REPORTER,
                    text: "screen width"
                },
                {
                    opcode: "screenHeight",
                    blockType: BlockType.REPORTER,
                    text: "screen height"
                },
                "---",
                {
                    opcode: "setWindowName",
                    blockType: BlockType.COMMAND,
                    text: "set window name to [NAME]",
                    arguments: {
                        NAME: {
                            type: ArgumentType.STRING,
                            defaultValue: "My Cool Game"
                        }
                    }
                },
                {
                    opcode: "getWindowName",
                    blockType: BlockType.REPORTER,
                    text: "window name"
                },
                {
                    opcode: "isFocused",
                    blockType: BlockType.BOOLEAN,
                    text: "is user using this window?"
                },
                {
                    opcode: "closeWindow",
                    blockType: BlockType.COMMAND,
                    isTerminal: true,
                    text: "close window"
                },
            ]
        };
    }

    // blocks
    isPackaged() {
        return this.runtime.isPackaged;
    }
    moveWindow(args) {
        const x = Cast.toNumber(args.X);
        const y = Cast.toNumber(args.Y);
        window.moveTo(x, y);
    }
    setX(args) {
        const x = Cast.toNumber(args.X);
        const y = window.screenY;
        window.moveTo(x, y);
    }
    changeX(args) {
        const x = Cast.toNumber(args.X);
        window.moveBy(x, 0);
    }
    setY(args) {
        const x = window.screenX;
        const y = Cast.toNumber(args.Y);
        window.moveTo(x, y);
    }
    changeY(args) {
        const y = Cast.toNumber(args.Y);
        window.moveBy(0, y);
    }
    windowX() {
        return window.screenLeft;
    }
    windowY() {
        return window.screenTop;
    }
    resizeWindow(args) {
        const width = Cast.toNumber(args.WIDTH);
        const height = Cast.toNumber(args.HEIGHT);
        window.resizeTo(width, height);
    }
    windowWidth() {
        return window.outerWidth;
    }
    windowHeight() {
        return window.outerHeight;
    }
    screenWidth() {
        return screen.width;
    }
    screenHeight() {
        return screen.height;
    }
    enableFullscreen() {
        document.documentElement.requestFullscreen();
    }
    exitFullscreen() {
        document.exitFullscreen();
    }
    isFullscreen() {
        if (document.fullscreenElement) {
            return true;
        }
        return false;
    }
    setWindowName(args) {
        const name = Cast.toString(args.NAME);
        document.title = name;
    }
    getWindowName() {
        return document.title;
    }
    isFocused() {
        return document.hasFocus();
    }
    closeWindow() {
        window.close();
    }
}

module.exports = JgPackagerApplicationsBlocks;