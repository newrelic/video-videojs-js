import ShakaTech from '../../src/techs/shaka.js';

function makeTech({ shakaPlayer } = {}) {
  return { shakaPlayer, el: () => ({ player: {} }) };
}

describe('ShakaTech', () => {
  describe('isLive', () => {
    it('returns the Shaka player isLive() value', () => {
      expect(new ShakaTech(makeTech({ shakaPlayer: { isLive: () => true } })).isLive()).toBe(true);
      expect(new ShakaTech(makeTech({ shakaPlayer: { isLive: () => false } })).isLive()).toBe(false);
    });

    it('returns null when the Shaka player throws', () => {
      const shakaPlayer = {
        isLive: () => {
          throw new Error('not loaded');
        },
      };
      expect(new ShakaTech(makeTech({ shakaPlayer })).isLive()).toBeNull();
    });
  });
});
