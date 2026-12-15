const formatMessage = require('format-message');

// setupUnsandboxedExtensionAPI calls createTranslate(vm) for every extension load.
// Each call used to add another LOCALE_CHANGED listener to the vm that never got
// removed, so loading a handful of (especially failing/retrying) extensions tripped
// Node's MaxListenersExceededWarning and leaked closures. Cache one translate
// instance per vm so the listener is registered exactly once.
const translateCache = new WeakMap();

/**
 * @param {VM|null} vm
 * @returns {object}
 */
const createTranslate = vm => {
    if (vm && (typeof vm === 'object' || typeof vm === 'function')) {
        const cached = translateCache.get(vm);
        if (cached) return cached;
    }
    const namespace = formatMessage.namespace();

    const translate = (message, args) => {
        if (message && typeof message === 'object') {
            // already in the expected format
        } else if (typeof message === 'string') {
            message = {
                default: message
            };
        } else {
            throw new Error('unsupported data type in translate()');
        }
        return namespace(message, args);
    };

    const generateId = defaultMessage => `_${defaultMessage}`;

    const getLocale = () => {
        if (vm) return vm.getLocale();
        if (typeof navigator !== 'undefined') return navigator.language;
        return 'en';
    };

    let storedTranslations = {};
    translate.setup = newTranslations => {
        if (newTranslations) {
            storedTranslations = newTranslations;
        }
        namespace.setup({
            locale: getLocale(),
            missingTranslation: 'ignore',
            generateId,
            translations: storedTranslations
        });
    };

    Object.defineProperty(translate, 'language', {
        configurable: true,
        enumerable: true,
        get: () => getLocale()
    });

    translate.setup({});

    if (vm) {
        vm.on('LOCALE_CHANGED', () => {
            translate.setup(null);
        });
        if (typeof vm === 'object' || typeof vm === 'function') {
            translateCache.set(vm, translate);
        }
    }

    return translate;
};

module.exports = createTranslate;
