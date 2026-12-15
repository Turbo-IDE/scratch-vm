const {test} = require('tap');

// Simulate the network being down or filtered
// Run this before fetch-with-timeout.js is gets loaded.
global.fetch = () => Promise.reject(new Error('Simulated network error'));

const Scratch3TranslateBlocks = require('../../src/extensions/scratch3_translate/index');

// Node 21 and later defines a navigator object, but we want to override that for the test
Object.defineProperty(global, 'navigator', {
    value: {
        language: 'en-US'
    }
});

// Translate tries to access AbortController from window, but does not require it to exist.
global.window = {};

test('createTranslate registers one LOCALE_CHANGED listener per vm', t => {
    const {EventEmitter} = require('events');
    const createTranslate = require('../../src/extension-support/tw-l10n');
    class FakeVm extends EventEmitter {
        getLocale () {
            return 'en';
        }
    }
    const vm = new FakeVm();
    const first = createTranslate(vm);
    const second = createTranslate(vm);
    t.equal(second, first, 'same vm returns the cached translate instance');
    t.equal(vm.listenerCount('LOCALE_CHANGED'), 1, 'only one listener registered');
    const otherVm = new FakeVm();
    const third = createTranslate(otherVm);
    t.not(third, first, 'different vm gets its own instance');
    t.equal(otherVm.listenerCount('LOCALE_CHANGED'), 1);
    t.end();
});

test('translate returns original string on network error', t => {
    t.plan(1);

    const extension = new Scratch3TranslateBlocks();
    extension.getTranslate({WORDS: 'My message 123123', LANGUAGE: 'es'})
        .then(message => {
            t.equal(message, 'My message 123123');
            t.end();
        });
});
