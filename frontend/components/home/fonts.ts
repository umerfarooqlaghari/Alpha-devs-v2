import localFont from 'next/font/local';

// Kept in the repo rather than fetched by next/font/google: Google sometimes answers with a font URL
// that Turbopack cannot parse, which fails the whole build at random.

export const bricolage = localFont({
    src: './fonts/bricolage-grotesque.woff2',
    weight: '200 800',
    variable: '--font-bricolage',
    display: 'swap',
});

export const instrument = localFont({
    src: [
        { path: './fonts/instrument-serif.woff2', weight: '400', style: 'normal' },
        { path: './fonts/instrument-serif-italic.woff2', weight: '400', style: 'italic' },
    ],
    variable: '--font-instrument',
    display: 'swap',
    adjustFontFallback: 'Times New Roman',
});

export const jetbrains = localFont({
    src: './fonts/jetbrains-mono.woff2',
    weight: '400 500',
    variable: '--font-jetbrains',
    display: 'swap',
});

export const homeFontVariables = `${bricolage.variable} ${instrument.variable} ${jetbrains.variable}`;
