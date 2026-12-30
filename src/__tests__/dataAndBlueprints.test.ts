import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { PROJECTS_DATA } from '../game/data/projects';
import { CERTIFICATIONS_DATA } from '../game/data/certifications';
import { SKILLS_DATA } from '../game/data/skills';
import { CHALLENGES_DATA } from '../game/data/challenges';
import { PERSONAL_PROFILE } from '../game/data/personal';
import { WORLDS_DATA } from '../game/data/worlds';
import { WORLD_BLUEPRINTS } from '../game/maps/worldBlueprints';

describe('Portfolio Data Integrity & Assets', () => {
  it('contains strictly the three approved projects with no extras', () => {
    expect(PROJECTS_DATA.map((p) => p.title)).toEqual([
      'BURN X',
      'NIRVANA SPACE',
      'SIXTHSENSE',
    ]);
  });

  it('contains strictly both original verified Oracle certificates pointing to real PDF files on disk', () => {
    expect(CERTIFICATIONS_DATA).toHaveLength(2);
    expect(CERTIFICATIONS_DATA[0].certificateId).toBe('100929971OCPJSE11');
    expect(CERTIFICATIONS_DATA[0].issuedDate).toBe('November 20, 2024');
    expect(CERTIFICATIONS_DATA[1].certificateId).toBe('100929971OCSSQL12C');
    expect(CERTIFICATIONS_DATA[1].issuedDate).toBe('November 12, 2024');

    for (const cert of CERTIFICATIONS_DATA) {
      const diskPath = path.resolve(process.cwd(), 'public', cert.pdfPath.replace(/^\//, ''));
      expect(fs.existsSync(diskPath)).toBe(true);
      expect(fs.statSync(diskPath).size).toBeGreaterThan(100000);
    }
  });

  it('includes the verified resume PDF file and real external links', () => {
    expect(PERSONAL_PROFILE.links.github).toBe('https://github.com/dharaninivash');
    expect(PERSONAL_PROFILE.links.linkedin).toBe('https://www.linkedin.com/in/dharani-nivash-95391816a/');
    expect(PERSONAL_PROFILE.links.email).toBe('dharaninivasha@gmail.com');
    const resumeDisk = path.resolve(process.cwd(), 'public', PERSONAL_PROFILE.links.resumePdf!.replace(/^\//, ''));
    expect(fs.existsSync(resumeDisk)).toBe(true);
    expect(fs.statSync(resumeDisk).size).toBeGreaterThan(1000);
  });

  it('contains all 14 substantiated technical skills and 6 valid challenges', () => {
    expect(SKILLS_DATA).toHaveLength(14);
    expect(CHALLENGES_DATA).toHaveLength(6);
    for (const ch of CHALLENGES_DATA) {
      expect(ch.correctIndex).toBeGreaterThanOrEqual(0);
      expect(ch.correctIndex).toBeLessThan(ch.options.length);
      expect(ch.timeLimitSec).toBeGreaterThan(0);
    }
  });

  it('defines 7 worlds (9 compact rooms) with valid blueprints and in-bounds coordinates', () => {
    expect(WORLDS_DATA).toHaveLength(7);
    const totalRooms = WORLDS_DATA.reduce((sum, w) => sum + w.stages.length, 0);
    expect(totalRooms).toBe(9);

    for (const bp of Object.values(WORLD_BLUEPRINTS)) {
      const maxX = bp.widthTiles * 16;
      const maxY = bp.heightTiles * 16;
      expect(bp.spawn.x).toBeGreaterThan(0);
      expect(bp.spawn.x).toBeLessThan(maxX);
      expect(bp.spawn.y).toBeGreaterThan(0);
      expect(bp.spawn.y).toBeLessThan(maxY);
      expect(bp.portal.x).toBeGreaterThan(0);
      expect(bp.portal.x).toBeLessThan(maxX);
      expect(bp.portal.y).toBeGreaterThan(0);
      expect(bp.portal.y).toBeLessThanOrEqual(maxY);
      expect(bp.hints && bp.hints.length).toBeGreaterThan(0);
      for (const st of bp.stations) {
        expect(st.x).toBeGreaterThan(0);
        expect(st.x).toBeLessThan(maxX);
      }
      // Verify W2 vertical book tower tiers are one-way so bounce springs pass through!
      if (bp.roomId === 'w2') {
        const upperTiers = bp.solids.filter((s) => s.y < 28);
        expect(upperTiers.every((t) => t.oneWay === true)).toBe(true);
      }
    }
  });
});
