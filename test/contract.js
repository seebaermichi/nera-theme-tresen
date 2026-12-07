// The theme's contract: what a site may rely on. Renaming or removing any of
// it is a breaking release. The suite tests (contract, coupling,
// plugin-classes) and the theme's own tests read it.

export const VIEWS = [
    'layouts/layout.pug',
    'partials/head.pug',
    'partials/tokens.pug',
    'partials/helpers.pug',
    'partials/header.pug',
    'partials/lang-switch.pug',
    'partials/footer.pug',
    'partials/scripts.pug',
]

// §S3.1: the page types (the `layout:` values) and the partials they use.
export const PAGE_TYPES = ['pages/default.pug', 'pages/home.pug', 'pages/contact.pug', 'pages/list.pug', 'pages/gallery.pug']

export const BUSINESS_PARTIALS = [
    'partials/page-header.pug',
    'partials/cards.pug',
    'partials/address.pug',
    'partials/opening-hours.pug',
    'partials/facts.pug',
]

// §S3.2, §S19.3
export const BUSINESS_SEAMS = ['partials/hero-media.pug', 'partials/card-media.pug', 'partials/contact-form.pug', 'partials/stack-group.pug']

export const SEAMS = [
    'partials/head-extra.pug',
    'partials/nav-main.pug',
    'partials/footer-extra.pug',
    'partials/scripts-extra.pug',
]

export const BLOCKS = ['head', 'header', 'main', 'footer', 'scripts']

export const HELPERS = ['pageLang', 'sameLang', 'homeHref', 'formatDate', 'isoDate', 'hrefFor']

export const TOKENS = {
    color: ['bg', 'surface', 'text', 'muted', 'accent', 'accent_text', 'border', 'focus'],
    font: ['body', 'heading', 'mono'],
    size: ['base', 'measure', 'width', 'radius', 'space'],
}

export const THEME_KEYS = ['label', 'tokens', 'extra_css', 'footer_links', 'footer']

export const T_KEYS = [
    // shared (§S2.6)
    'Skip to content',
    'Main navigation',
    'Language',
    'Legal',
    // business (§S3.3)
    'Opening hours',
    'Closed',
    'Contact details',
    'Phone',
    'Email',
]

export const SHELL_CLASSES = [
    'skip-link',
    'site-header',
    'site-header__inner',
    'site-header__brand',
    'site-header__nav',
    'lang-switch',
    'lang-switch__list',
    'lang-switch__item',
    'lang-switch__link',
    'site-main',
    'site-footer',
    'site-footer__inner',
    'site-footer__legal',
    'site-footer__copy',
]

// §S3.6, the classes beyond the shell.
export const BUSINESS_CLASSES = [
    'page__header',
    'page__title',
    'page__lead',
    'page__body',
    'hero',
    'hero__inner',
    'hero__title',
    'hero__text',
    'hero__actions',
    'hero__media',
    'hero__image',
    'button',
    'button--secondary',
    'cards',
    'cards--list',
    'cards__title',
    'card',
    'card__media',
    'card__image',
    'card__title',
    'card__link',
    'card__text',
    'contact',
    'contact__form',
    'contact__aside',
    'gallery',
    'opening-hours',
    'opening-hours__row',
    'opening-hours__days',
    'opening-hours__time',
    'opening-hours__note',
    'address',
    'address__line',
    'address__link',
    'facts',
    'facts__item',
    'facts__label',
    'facts__value',
    // §S19.4
    'visit',
    'visit__col',
    // §S19.3: written in the stack-group seam's comment, the fill a site
    // copies; the theme renders none of them
    'stack-group',
    'stack-group__item',
    'stack-group__body',
    'stack-group__title',
    'site-footer__cols',
    'site-footer__col',
    'site-footer__heading',
]

export const PUBLIC_CLASSES = [...SHELL_CLASSES, ...BUSINESS_CLASSES]

// The plugin classes the theme styles (§S3.5), at the peer floors.
export const PLUGIN_CLASSES = {
    '@nera-static/plugin-contact-form': {
        range: '^2.0.0',
        classes: [
            'contact-form',
            'contact-form__intro',
            'contact-form__field',
            'contact-form__label',
            'contact-form__label--checkbox',
            'contact-form__label--radio',
            'contact-form__label-text',
            'contact-form__input',
            'contact-form__input--textarea',
            'contact-form__input--select',
            'contact-form__input--checkbox',
            'contact-form__input--radio',
            'contact-form__input--error',
            'contact-form__options',
            'contact-form__consent',
            'contact-form__status',
            'contact-form__submit',
        ],
    },
    '@nera-static/plugin-images': {
        range: '^1.0.2',
        classes: ['nera-image', 'nera-image__caption'],
    },
    '@nera-static/plugin-navigation': {
        range: '^3.1.0',
        classes: ['nav', 'nav--list', 'nav__item', 'nav__link', 'nav__link--active', 'nav__link--active-path'],
    },
    '@nera-static/plugin-social-media-links': {
        range: '^3.0.0',
        classes: [
            'social-media-links',
            'social-media-links__list',
            'social-media-links__item',
            'social-media-links__link',
            'social-media-links__icon',
            'social-media-links__label',
        ],
    },
}

// The plugin data a view must never read (it reaches a page through a seam
// the site fills).
export const PLUGIN_DATA = ['contactForm', 'images', 'socialMediaLinks', 'nav', 'stackGroups', 'stackGroupsByLang']

// The peers, in the order of PLUGIN_CLASSES.
export const PLUGINS = Object.keys(PLUGIN_CLASSES)

// Plugins only the fixture uses, no peers (§S19.1): plugin-stacks fills the
// stack-group seam, plugin-one-page merges sections into the home pages. The
// theme styles none of their classes, so they have no PLUGIN_CLASSES entry.
export const FIXTURE_PLUGINS = ['@nera-static/plugin-one-page', '@nera-static/plugin-stacks']

// Classes plugin-navigation builds at render time, matched by the source
// that builds them.
export const COMPUTED = {
    nav: /navBlock = \(app\.nav && app\.nav\.navClass\) \|\| 'nav'/,
    'nav--list': /`\$\{navBlock\}--list`/,
    'nav__item': /`\$\{navBlock\}__item`/,
    'nav__link': /`\$\{navBlock\}__link`/,
    'nav__link--active': /'nav__link--active'/,
    'nav__link--active-path': /'nav__link--active-path'/,
}

// plugin-contact-form classes the theme must never style, as both elements
// have to stay hidden.
export const UNSTYLED_PLUGIN_CLASSES = ['contact-form__decoy', 'contact-form__recipient']

// The options of contractSuite (@nera-static/test-utils/theme).
export const CONTRACT = {
    views: [...VIEWS, ...BUSINESS_PARTIALS],
    seams: [...SEAMS, ...BUSINESS_SEAMS],
    pageTypes: PAGE_TYPES,
    blocks: BLOCKS,
    helpers: HELPERS,
    globals: ['neraTheme'],
    keys: THEME_KEYS,
    tokens: TOKENS,
    values: {
        'label': 'Tresen',
        'extra_css': [],
        'footer_links': [],
        'footer': { show_hours: true },
    },
    tKeys: T_KEYS,
    classes: PUBLIC_CLASSES,
    pluginData: PLUGIN_DATA,
    contentOutputOnly: true,
}
