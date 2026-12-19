// If a project uses an extension but does not specify a URL, it will default to
// the URLs given here, if it exists. This is useful for compatibility with other mods.

const defaults = {
    // Box2D (`griffpatch`) is not listed here because our extension is not actually
    // compatible with the original version due to fields vs inputs.

    // Scratch Lab Animated Text - https://lab.scratch.mit.edu/text/
    text: 'https://extensions.turbowarp.org/lab/text.js',

    // Turboloader's AudioStream
    audiostr: 'https://extensions.turbowarp.org/turboloader/audiostream.js',

    // Face Sensing - https://lab.scratch.mit.edu/face/ - https://scratch.mit.edu/discuss/topic/842592/
    faceSensing: 'https://extensions.turbowarp.org/lab/face-sensing.js',

    // Video Sprites - https://lab.scratch.mit.edu/videosprites/
    videoSprites: 'https://extensions.turbowarp.org/lab/video-sprites.js',

    // DANV WOW Economy - local path
    danvWowEconomy: '/static/turboshare-extensions/WOWEconomy.js',

    // Turbo-IDE G3 engine extensions - served by this editor itself; used when a
    // project references them by bare ID without a URL (e.g. only via stored configs).
    gandiPhysics: '/static/turboshare-extensions/gandi-physics.js',
    gandiParticles: '/static/turboshare-extensions/gandi-particles.js',
    gandiLighting: '/static/turboshare-extensions/gandi-lighting.js',
    GandiKamera: '/static/turboshare-extensions/gandi-kamera.js',

    // ── PenguinMod default URLs ───────────────────────────────────────
    // These cover bare IDs that PenguinMod projects may store without a URL
    // when the extension was community-hosted, not built in.

    // griffpatch box2d (compatible TurboWarp version)
    griffpatch: 'https://extensions.turbowarp.org/box2d.js',

    // PenguinMod gallery extensions (fallback to PM gallery if not built-in)
    // Note: Most PM extensions are now built-in; these are for gallery-hosted ones.
    penguinmod: 'https://extensions.penguinmod.com/extensions/penguinmod.js',
};

module.exports = defaults;
