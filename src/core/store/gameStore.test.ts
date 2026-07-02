import { beforeEach, describe, expect, it } from 'vitest';
import { getSectionRegister } from '../../worldSkin/lokaSkin';
import { useGameStore } from './gameStore';

describe('useGameStore world color register', () => {
  beforeEach(() => {
    useGameStore.setState({
      currentWorldColorRegister: null,
      currentBeaconColorHex: null,
      currentBeaconHueShift: 0,
    });
  });

  it('mirrors the full loka register into legacy beacon color fields', () => {
    const register = getSectionRegister('part-1');

    useGameStore.getState().setCurrentWorldColorRegister(register);

    expect(useGameStore.getState().currentWorldColorRegister).toEqual(register);
    expect(useGameStore.getState().currentBeaconColorHex).toBe(register.colorHex);
    expect(useGameStore.getState().currentBeaconHueShift).toBe(register.hueShift);
  });

  it('keeps the legacy setter as a compatibility fallback', () => {
    useGameStore.getState().setCurrentWorldColorRegister(getSectionRegister('part-2'));

    useGameStore.getState().setCurrentBeaconColor('#10B5A7', 0.25);

    expect(useGameStore.getState().currentWorldColorRegister).toBeNull();
    expect(useGameStore.getState().currentBeaconColorHex).toBe('#10B5A7');
    expect(useGameStore.getState().currentBeaconHueShift).toBe(0.25);
  });
});
