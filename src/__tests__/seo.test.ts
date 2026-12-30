import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PERSONAL_PROFILE } from '../game/data/personal';

const root = process.cwd();
const read = (rel: string) => fs.readFileSync(path.resolve(root, rel), 'utf-8');

describe('SEO & Identity Configuration', () => {
  it('contains valid SEO metadata, canonical URL, no accidental noindex, and valid JSON-LD', () => {
    const html = read('index.html');

    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<title>Dharani Nivash A | AI &amp; Data Science Developer | Portfolio</title>');
    expect(html).toContain('<link rel="canonical" href="https://dharaninivash.pages.dev/" />');
    expect(html).toContain('<meta name="author" content="Dharani Nivash A" />');
    expect(html).not.toMatch(/<meta[^>]*name="robots"[^>]*noindex/i);

    // Strip HTML comments before verifying active tags (so commented placeholders are ignored)
    const activeHtml = html.replace(/<!--[\s\S]*?-->/g, '');
    expect(activeHtml).not.toContain('YOUR_GOOGLE_SEARCH_CONSOLE_VERIFICATION_TOKEN');
    expect(activeHtml).not.toContain('YOUR_X_HANDLE');

    // Verify no duplicate canonical/title/description tags
    expect(activeHtml.match(/<title>/g)?.length).toBe(1);
    expect(activeHtml.match(/rel="canonical"/g)?.length).toBe(1);
    expect(activeHtml.match(/name="description"/g)?.length).toBe(1);
    expect(activeHtml.match(/property="og:title"/g)?.length).toBe(1);
    expect(activeHtml.match(/name="twitter:card"/g)?.length).toBe(1);

    // Parse JSON-LD strictly
    const match = activeHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match).not.toBeNull();
    const jsonLd = JSON.parse(match![1]);
    expect(jsonLd['@context']).toBe('https://schema.org');
    expect(Array.isArray(jsonLd['@graph'])).toBe(true);

    const types = jsonLd['@graph'].map((node: { '@type': string }) => node['@type']);
    expect(types).toEqual(expect.arrayContaining(['WebSite', 'ProfilePage', 'Person', 'ScholarlyArticle']));

    const person = jsonLd['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person');
    expect(person.name).toBe('Dharani Nivash A');
    expect(person.jobTitle).toBe('AI & Data Science Developer');
    expect(person.url).toBe('https://dharaninivash.pages.dev/');
    expect(person.sameAs).toEqual([
      'https://www.linkedin.com/in/dharani-nivash-95391816a/',
      'https://github.com/dharaninivash',
      'https://ieeexplore.ieee.org/document/10987288',
    ]);
  });

  it('provides valid sitemap.xml, robots.txt, icons, OG image, and preserved GSC file verification', () => {
    const sitemap = read('public/sitemap.xml');
    expect(sitemap).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(sitemap).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(sitemap).toContain('<loc>https://dharaninivash.pages.dev/</loc>');
    expect(sitemap.match(/<loc>/g)?.length).toBe(1);
    expect(sitemap).not.toContain('google37667fe05ff7ba17');

    const robots = read('public/robots.txt');
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://dharaninivash.pages.dev/sitemap.xml');
    expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);

    for (const rel of [
      'public/favicon.svg',
      'public/og-image.png',
      'public/apple-touch-icon.png',
      'public/google37667fe05ff7ba17.html',
      'functions/google37667fe05ff7ba17.html.js',
    ]) {
      expect(fs.existsSync(path.resolve(root, rel))).toBe(true);
    }

    expect(read('public/google37667fe05ff7ba17.html').trim()).toBe(
      'google-site-verification: google37667fe05ff7ba17.html'
    );
  });

  it('keeps personal identity and unverified social placeholders honest', () => {
    expect(PERSONAL_PROFILE.fullName).toBe('Dharani Nivash A');
    expect(PERSONAL_PROFILE.headline).toContain('AI & Data Science Developer');
    expect(PERSONAL_PROFILE.links.ieee).toBe('https://ieeexplore.ieee.org/document/10987288');
    expect(PERSONAL_PROFILE.links.instagram).toBeNull();
    expect(PERSONAL_PROFILE.links.twitter).toBeNull();
  });
});
