import HlsJsTech from '../../src/techs/hls-js.js';

function makeTech({ vhs_ } = {}) {
  return { vhs_, el: () => ({ player: {} }) };
}

describe('HlsJsTech', () => {
  describe('getSrc', () => {
    it('returns the manifest URL from the Hls.js instance, not the <video> tag currentSrc', () => {
      const tech = makeTech({ vhs_: { url: 'https://cdn.example.com/manifest.m3u8' } });
      const t = new HlsJsTech(tech);
      expect(t.getSrc()).toBe('https://cdn.example.com/manifest.m3u8');
    });
  });

  describe('isLive', () => {
    const withMedia = (media) => makeTech({ vhs_: { playlists: { media: () => media } } });

    it('is true for a playlist without endList (live)', () => {
      expect(new HlsJsTech(withMedia({ endList: false })).isLive()).toBe(true);
    });

    it('is false for a playlist with endList (VOD)', () => {
      expect(new HlsJsTech(withMedia({ endList: true })).isLive()).toBe(false);
    });

    it('is null before the media playlist loads', () => {
      expect(new HlsJsTech(withMedia(undefined)).isLive()).toBeNull();
    });

    it('is null when vhs_ has no playlists', () => {
      expect(new HlsJsTech(makeTech({ vhs_: {} })).isLive()).toBeNull();
    });
  });

  describe('isUsing', () => {
    it('is true when the tech exposes vhs_', () => {
      expect(HlsJsTech.isUsing(makeTech({ vhs_: {} }))).toBe(true);
    });

    it('is false when the tech has no vhs_', () => {
      expect(HlsJsTech.isUsing(makeTech({ vhs_: null }))).toBe(false);
    });
  });
});
