const ScratchCommon = require('./tw-extension-api-common');
const AsyncLimiter = require('../util/async-limiter');
const createTranslate = require('./tw-l10n');
const staticFetch = require('../util/tw-static-fetch');

/* eslint-disable require-await */

/**
 * Parse a URL object or return null.
 * @param {string} url
 * @returns {URL|null}
 */
const parseURL = url => {
    try {
        return new URL(url, location.href);
    } catch (e) {
        return null;
    }
};

/**
 * Sets up the global.Scratch API for an unsandboxed extension.
 * @param {VirtualMachine} vm
 * @returns {Promise<object[]>} Resolves with a list of extension objects when Scratch.extensions.register is called.
 */
const setupUnsandboxedExtensionAPI = vm => new Promise(resolve => {
    const extensionObjects = [];
    const register = extensionObject => {
        extensionObjects.push(extensionObject);
        resolve(extensionObjects);
    };

    // Create a new copy of global.Scratch for each extension
    const Scratch = Object.assign({}, global.Scratch || {}, ScratchCommon);
    Scratch.extensions = {
        isMistWarp: true,
        isPenguinMod: true,
        unsandboxed: true,
        register
    };
    Scratch.vm = vm;
    Scratch.renderer = vm.runtime.renderer;

    Scratch.canFetch = async url => {
        const parsed = parseURL(url);
        if (!parsed) {
            return false;
        }
        // Always allow protocols that don't involve a remote request.
        if (parsed.protocol === 'blob:' || parsed.protocol === 'data:') {
            return true;
        }
        return vm.securityManager.canFetch(parsed.href);
    };

    Scratch.canOpenWindow = async url => {
        const parsed = parseURL(url);
        if (!parsed) {
            return false;
        }
        // Always reject protocols that would allow code execution.
        // eslint-disable-next-line no-script-url
        if (parsed.protocol === 'javascript:') {
            return false;
        }
        return vm.securityManager.canOpenWindow(parsed.href);
    };

    Scratch.canRedirect = async url => {
        const parsed = parseURL(url);
        if (!parsed) {
            return false;
        }
        // Always reject protocols that would allow code execution.
        // eslint-disable-next-line no-script-url
        if (parsed.protocol === 'javascript:') {
            return false;
        }
        return vm.securityManager.canRedirect(parsed.href);
    };

    Scratch.canRecordAudio = async () => vm.securityManager.canRecordAudio();

    Scratch.canRecordVideo = async () => vm.securityManager.canRecordVideo();

    Scratch.canReadClipboard = async () => vm.securityManager.canReadClipboard();

    Scratch.canNotify = async () => vm.securityManager.canNotify();

    Scratch.canGeolocate = async () => vm.securityManager.canGeolocate();

    Scratch.canEmbed = async url => {
        const parsed = parseURL(url);
        if (!parsed) {
            return false;
        }
        return vm.securityManager.canEmbed(parsed.href);
    };

    Scratch.canDownload = async (url, name) => {
        const parsed = parseURL(url);
        if (!parsed) {
            return false;
        }
        // Always reject protocols that would allow code execution.
        // eslint-disable-next-line no-script-url
        if (parsed.protocol === 'javascript:') {
            return false;
        }
        return vm.securityManager.canDownload(url, name);
    };

    Scratch.fetch = async (url, fetchOptions) => {
        const actualURL = url instanceof Request ? url.url : url;

        const staticFetchResult = staticFetch(url);
        if (staticFetchResult) {
            return staticFetchResult;
        }

        if (!await Scratch.canFetch(actualURL)) {
            throw new Error(`Permission to fetch ${actualURL} rejected.`);
        }
        return fetch(url, fetchOptions);
    };

    Scratch.download = async (url, file) => {
        if (!await Scratch.canDownload(url, file)) {
            throw new Error(`Permission to download ${file} rejected.`);
        }

        // Initiate a download in a browser-compatible way.
        const link = document.createElement('a');
        link.href = url;
        link.download = file;
        document.body.appendChild(link);
        link.click();
        if (typeof link.remove === 'function') {
            link.remove();
        } else if (link.parentNode && typeof link.parentNode.removeChild === 'function') {
            link.parentNode.removeChild(link);
        }
    };

    Scratch.openWindow = async (url, features) => {
        if (!await Scratch.canOpenWindow(url)) {
            throw new Error(`Permission to open tab ${url} rejected.`);
        }
        // Use noreferrer to prevent new tab from accessing `window.opener`
        const baseFeatures = 'noreferrer';
        features = features ? `${baseFeatures},${features}` : baseFeatures;
        return window.open(url, '_blank', features);
    };

    Scratch.redirect = async url => {
        if (!await Scratch.canRedirect(url)) {
            throw new Error(`Permission to redirect to ${url} rejected.`);
        }
        location.href = url;
    };

    Scratch.translate = createTranslate(vm);

    // Allow VM users to extend the API surface for unsandboxed extensions.
    // This is used by tests and by embedding environments.
    if (vm && typeof vm.emit === 'function') {
        vm.emit('CREATE_UNSANDBOXED_EXTENSION_API', Scratch);
    }

    // ScratchX compatibility layer: many old unsandboxed extensions expect a
    // global `ScratchExtensions.register(...)` function.
    // Keep this alias in sync with the simplified ScratchX layer used elsewhere.
    global.ScratchExtensions = {
        register: (name, descriptor, extensionObject) => {
            void name;
            void descriptor;
            Scratch.extensions.register(extensionObject);
        }
    };

    // Assign the Scratch object to global so extensions can access it
    global.Scratch = Scratch;
});

/**
 * Register an extension that delivered itself via `global.tempExt` instead of
 * calling `Scratch.extensions.register` (the format used by the Gandi 3 engine
 * extension bundles: `globalThis.tempExt = {Extension, info, l10n}`, where
 * `Extension` is a class constructed with the vm runtime).
 * Consumes and clears `global.tempExt`. Returns false when no usable
 * `tempExt` is present, so the caller can fall back to the registration timeout.
 * @param {VirtualMachine} vm - the virtual machine the extension belongs to
 * @returns {boolean} whether an extension instance was registered
 */
const tryRegisterTempExtension = vm => {
    const tempExt = global.tempExt;
    if (!tempExt || typeof tempExt.Extension !== 'function') {
        return false;
    }
    if (!global.Scratch || !global.Scratch.extensions ||
        typeof global.Scratch.extensions.register !== 'function') {
        return false;
    }
    delete global.tempExt;
    const instance = new tempExt.Extension(vm && vm.runtime);
    global.Scratch.extensions.register(instance);
    return true;
};

/**
 * Disable the existing global.Scratch unsandboxed extension APIs.
 * This helps debug poorly designed extensions.
 */
const teardownUnsandboxedExtensionAPI = () => {
    // Check if global.Scratch exists before trying to access it
    if (global.Scratch && global.Scratch.extensions) {
        global.Scratch.extensions.register = () => {
            throw new Error('Too late to register new extensions.');
        };
    }

    // Remove ScratchX alias between loads to keep global state clean.
    delete global.ScratchExtensions;

    // Remove any tempExt handoff left behind by this load.
    delete global.tempExt;
};

/**
 * Load an unsandboxed extension from an arbitrary URL. This is dangerous.
 * @param {string} extensionURL
 * @param {Virtualmachine} vm
 * @returns {Promise<object[]>} Resolves with a list of extension objects if the extension was loaded successfully.
 */
// Preload links currently in the document, keyed by resolved URL. The link is removed
// by loadUnsandboxedExtension's settle path once the script has executed (or the load
// failed), NOT when the download finishes: removing it at download time could make the
// browser drop the preloaded response before the serialized script step consumes it,
// and earns a "preloaded but not used" console warning.
const pendingPreloads = new Map();

const loadUnsandboxedExtension = (extensionURL, vm, preloadLink) => new Promise((resolve, reject) => {
    let isResolved = false;
    let registrationTimeout = null;
    let overallTimeout = null;
    let tempExtPollInterval = null;
    // First uncaught error thrown while this script evaluated, if any. A bundle that
    // throws during initial execution never reaches its own registration (the tempExt
    // handoff is assigned at the end of the bundle), which otherwise surfaces only as
    // an unexplained registration timeout.
    let capturedScriptError = null;

    const onScriptError = event => {
        if (capturedScriptError || !event) return;
        const parsedForError = parseURL(extensionURL);
        const scriptPath = parsedForError ? parsedForError.pathname : null;
        const filename = event.filename || '';
        if (scriptPath && filename && !filename.endsWith(scriptPath)) return;
        capturedScriptError = {
            message: event.message || String(event.error || 'unknown script error'),
            filename: filename || null,
            lineno: event.lineno || null,
            colno: event.colno || null,
            stack: (event.error && event.error.stack) || null
        };
    };

    const removePreloadLink = () => {
        if (!preloadLink) return;
        if (preloadLink._turbowarpPreloadKey) {
            pendingPreloads.delete(preloadLink._turbowarpPreloadKey);
        }
        if (typeof preloadLink.remove === 'function') {
            preloadLink.remove();
        }
    };

    const settle = (fn, arg) => {
        if (isResolved) return;
        isResolved = true;
        clearTimeout(registrationTimeout);
        clearTimeout(overallTimeout);
        clearInterval(tempExtPollInterval);
        if (typeof global.removeEventListener === 'function') {
            global.removeEventListener('error', onScriptError);
        }
        removePreloadLink();
        fn(arg);
    };

    const loadDiagnostics = () => ({
        scriptError: capturedScriptError,
        tempExtPresent: typeof global.tempExt === 'object' && global.tempExt !== null,
        scratchReady: Boolean(global.Scratch && global.Scratch.extensions &&
            typeof global.Scratch.extensions.register === 'function')
    });

    setupUnsandboxedExtensionAPI(vm)
        .then(extensionObjects => settle(resolve, extensionObjects))
        .catch(error => {
            error.url = extensionURL;
            error.type = 'registration-error';
            settle(reject, error);
        });

    // Clear any stale tempExt handoff so only this script's own registration counts.
    delete global.tempExt;

    const script = document.createElement('script');
    // This extension host serves Access-Control-Allow-Origin: *. Request CORS
    // so exceptions retain their message and stack instead of "Script error.".
    // Other extension hosts may only support classic, non-CORS script loading.
    const parsed = parseURL(extensionURL);
    if (parsed && parsed.origin === 'https://extensions.mistium.com') {
        script.crossOrigin = 'anonymous';
    }

    script.onerror = event => {
        const error = new Error(`Failed to load extension script from ${extensionURL}`);
        error.url = extensionURL;
        error.event = event;
        error.type = 'script-load-error';
        console.error(`Error loading unsandboxed script ${extensionURL}:`, error);
        settle(reject, error);
    };

    // Only start the registration deadline once the script has actually executed. A well-behaved
    // extension calls register() synchronously as it runs, so it has already resolved by now; this
    // grace period only catches scripts that ran but never registered. Arming it before the script
    // executes (e.g. during a slow download) would release the load queue while this script is
    // still pending, letting the next extension's global.Scratch capture this one's late
    // register() call. See tw-unsandboxed-extension-runner registration serialization.
    // Gandi-style bundles never call Scratch.extensions.register; they leave
    // `global.tempExt` behind once executed. Convert that into a registration.
    // Returns true when registered; throws when construction/registration failed.
    const attemptTempExtRegistration = () => {
        try {
            return tryRegisterTempExtension(vm);
        } catch (error) {
            error.url = extensionURL;
            error.type = 'registration-error';
            console.error(`Error registering tempExt extension from ${extensionURL}:`, error);
            settle(reject, error);
            return true; // settled; caller should stop
        }
    };

    script.onload = () => {
        if (isResolved) return;
        if (attemptTempExtRegistration()) return;
        // tempExt may also be assigned asynchronously shortly after execution (deferred
        // bundle init), so keep watching during the grace period instead of checking
        // only at this instant. A bundle that registers via Scratch.extensions.register
        // directly settles through setupUnsandboxedExtensionAPI and clears the poll.
        tempExtPollInterval = setInterval(() => {
            if (isResolved) return;
            attemptTempExtRegistration();
        }, 50);
        registrationTimeout = setTimeout(() => {
            const error = new Error(`Extension did not register within timeout period`);
            error.url = extensionURL;
            error.type = 'registration-timeout';
            Object.assign(error, loadDiagnostics());
            console.error(`Extension registration timeout for ${extensionURL}:`, error,
                'diagnostics:', loadDiagnostics());
            settle(reject, error);
        }, 10000); // 10 second registration deadline, measured from script execution
    };

    // Catch scripts that never load or execute at all.
    overallTimeout = setTimeout(() => {
        const error = new Error(`Overall timeout loading extension script from ${extensionURL}`);
        error.url = extensionURL;
        error.type = 'overall-timeout';
        error.scriptError = capturedScriptError;
        console.error(`Overall timeout loading unsandboxed script ${extensionURL}:`, error,
            'diagnostics:', loadDiagnostics());
        settle(reject, error);
    }, 30000); // 30 second overall timeout

    if (typeof global.addEventListener === 'function') {
        global.addEventListener('error', onScriptError);
    }

    script.src = extensionURL;
    document.body.appendChild(script);
})
    .then(objects => {
        teardownUnsandboxedExtensionAPI();
        return objects;
    })
    .catch(error => {
        teardownUnsandboxedExtensionAPI();
        throw error;
    });

const prefetchExtensionScript = extensionURL => {
    if (typeof document === 'undefined') {
        return null;
    }
    const parsed = parseURL(extensionURL);
    if (!parsed || (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')) {
        return null;
    }
    const existing = pendingPreloads.get(parsed.href);
    if (existing) return existing;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    if (parsed.origin === 'https://extensions.mistium.com') link.crossOrigin = 'anonymous';
    link.href = extensionURL;
    link._turbowarpPreloadKey = parsed.href;
    pendingPreloads.set(parsed.href, link);
    document.head.appendChild(link);
    return link;
};

// Because loading unsandboxed extensions requires messing with global state (global.Scratch),
// only let one extension register at a time. The script download is started up front (in
// parallel across extensions) so only the registration step is serialized.
const limiter = new AsyncLimiter(loadUnsandboxedExtension, 1);

// In-flight loads, keyed by resolved URL + owning vm. Project loads, library adds and
// the extension manager's URL-rewrite fallback can all request the same resource;
// without dedupe the limiter would queue (and re-execute) it more than once, and the
// duplicate preloads/registrations waste bandwidth and the registration timeouts.
const inFlightLoads = new Map();
const vmLoadIds = new WeakMap();
let nextVmLoadId = 1;
const vmLoadId = vm => {
    if (!vm || (typeof vm !== 'object' && typeof vm !== 'function')) return 0;
    let id = vmLoadIds.get(vm);
    if (!id) {
        id = nextVmLoadId++;
        vmLoadIds.set(vm, id);
    }
    return id;
};

const load = (extensionURL, vm) => {
    const parsed = parseURL(extensionURL);
    const key = `${vmLoadId(vm)}:${parsed ? parsed.href : extensionURL}`;
    const existing = inFlightLoads.get(key);
    if (existing) return existing;
    const preloadLink = prefetchExtensionScript(extensionURL);
    const promise = limiter.do(extensionURL, vm, preloadLink);
    inFlightLoads.set(key, promise);
    const cleanup = () => {
        if (inFlightLoads.get(key) === promise) {
            inFlightLoads.delete(key);
        }
    };
    promise.then(cleanup, cleanup);
    return promise;
};

module.exports = {
    setupUnsandboxedExtensionAPI,
    tryRegisterTempExtension,
    prefetchExtensionScript,
    load
};
