import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import type { SatoriOptions } from 'satori';

const GOOGLE_FONTS_CSS =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;800&display=swap';

async function loadFonts(): Promise<{ bold: ArrayBuffer; regular: ArrayBuffer }> {
  // Fetch the CSS to extract font URLs
  // Use an older IE User-Agent to get TTF format (satori doesn't support woff2)
  const css = await fetch(GOOGLE_FONTS_CSS, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 6.1; Trident/6.0)',
    },
  }).then((res) => res.text());

  // Extract font URLs — Google returns regular first, then bold
  const urls = [...css.matchAll(/src:\s*url\(([^)]+)\)/g)].map((m) => m[1]);
  if (urls.length < 2) throw new Error('Failed to extract font URLs from Google Fonts CSS');

  const [regular, bold] = await Promise.all(
    urls.map((url) => fetch(url).then((res) => res.arrayBuffer())),
  );
  return { bold, regular };
}

let fontCache: { bold: ArrayBuffer; regular: ArrayBuffer } | null = null;

async function getFonts() {
  if (!fontCache) {
    fontCache = await loadFonts();
  }
  return fontCache;
}

export async function generateOgImage(
  title: string,
  description?: string,
): Promise<Buffer> {
  const fonts = await getFonts();

  const opts: SatoriOptions = {
    width: 1200,
    height: 630,
    fonts: [
      {
        name: 'Bricolage Grotesque',
        data: fonts.bold,
        weight: 800,
        style: 'normal',
      },
      {
        name: 'Bricolage Grotesque',
        data: fonts.regular,
        weight: 400,
        style: 'normal',
      },
    ],
  };

  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#15224a',
          padding: '64px 72px',
        },
        children: [
          {
            type: 'div',
            props: {
              style: { fontSize: 38, fontFamily: 'Bricolage Grotesque', fontWeight: 800, color: '#fff3e4', letterSpacing: '-0.03em' },
              children: 'aristotle.me',
            },
          },
          // Title + description area — pushed to bottom
          {
            type: 'div',
            props: {
              style: {
                display: 'flex',
                flexDirection: 'column',
              },
              children: [
                {
                  type: 'div',
                  props: {
                    style: {
                      fontSize: title.length > 60 ? 80 : title.length > 14 ? 96 : title.length > 9 ? 140 : 190,
                      fontFamily: 'Bricolage Grotesque',
                      fontWeight: 800,
                      color: '#fff3e4',
                      lineHeight: 1,
                      letterSpacing: '-0.045em',
                      textShadow: '2px 1px 0 #40528f, 4px 2px 0 #40528f, 5px 3px 0 #40528f',
                    },
                    children: title,
                  },
                },
                ...(description
                  ? [
                      {
                        type: 'div',
                        props: {
                          style: {
                            fontSize: 34,
                            fontFamily: 'Bricolage Grotesque',
                            fontWeight: 400,
                            color: '#fff3e4',
                            lineHeight: 1.35,
                            marginTop: '28px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          },
                          children: description,
                        },
                      },
                    ]
                  : []),
              ],
            },
          },
        ],
      },
    },
    opts,
  );

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  const pngData = resvg.render();
  return pngData.asPng();
}
