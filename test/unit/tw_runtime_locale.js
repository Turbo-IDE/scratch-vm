const {test} = require('tap');
const formatMessage = require('format-message');
const VM = require('../../src/virtual-machine');

test('runtime locale API reflects vm.setLocale', async t => {
    const vm = new VM();

    await vm.setLocale('en', {});
    t.equal(vm.runtime.getOriginalFormatMessage(), formatMessage,
        'runtime returns the same format-message singleton virtual-machine writes to');
    t.equal(vm.runtime.getOriginalFormatMessage().setup().locale, 'en');
    t.equal(vm.runtime.getLocale(), 'en');
    t.equal(vm.getLocale(), 'en');

    await vm.setLocale('vi', {});
    t.equal(vm.runtime.getOriginalFormatMessage().setup().locale, 'vi');
    t.equal(vm.runtime.getLocale(), 'vi');

    if (typeof vm.quit === 'function') vm.quit();
    t.end();
});
