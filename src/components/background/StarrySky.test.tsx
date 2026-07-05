import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LOKA_WORLD_SKIN } from '../../worldSkin/lokaSkin';
import backgroundSource from './Background.tsx?raw';
import { StarrySky } from './StarrySky';

const skyMocks = vi.hoisted(() => ({
  backgroundProps: [] as Array<Record<string, unknown>>,
  starsProps: [] as Array<Record<string, unknown>>,
}));

vi.mock('./Background', () => ({
  Background: (props: Record<string, unknown>) => {
    skyMocks.backgroundProps.push(props);
    return <group data-testid="background" />;
  },
}));

vi.mock('./Stars', () => ({
  Stars: (props: Record<string, unknown>) => {
    skyMocks.starsProps.push(props);
    return <group data-testid="stars" />;
  },
}));

vi.mock('./FieldCartography', () => ({
  FieldCartography: () => <group data-testid="field-cartography" />,
}));

describe('StarrySky', () => {
  beforeEach(() => {
    skyMocks.backgroundProps.length = 0;
    skyMocks.starsProps.length = 0;
  });

  it('includes the procedural field cartography layer', () => {
    render(<StarrySky />);

    expect(screen.getByTestId('background')).toBeTruthy();
    expect(screen.getByTestId('stars')).toBeTruthy();
    expect(screen.getByTestId('field-cartography')).toBeTruthy();
  });

  it('drives sky intensity, rotation, and star color from Loka tokens', () => {
    render(<StarrySky />);

    expect(skyMocks.backgroundProps[0]).toMatchObject({
      intensity: LOKA_WORLD_SKIN.sky.starmapIntensity,
      speed: LOKA_WORLD_SKIN.sky.starmapRotationSpeed,
    });
    expect(skyMocks.starsProps[0]).toMatchObject({
      color: LOKA_WORLD_SKIN.sky.star,
      speed: LOKA_WORLD_SKIN.sky.starmapRotationSpeed,
    });
  });

  it('keeps the baked starmap and north star wired to Loka sky tokens', () => {
    expect(backgroundSource).toContain('/textures/starmap_2020_4k.ktx2');
    expect(backgroundSource).toContain('LOKA_WORLD_SKIN.sky.northStar');
    expect(backgroundSource).toContain('LOKA_WORLD_SKIN.sky.starmapIntensity');
    expect(backgroundSource).toContain('LOKA_WORLD_SKIN.sky.starmapRotationSpeed');
  });

  it('keeps character grounding as a shadow, not a cyan additive aura', () => {
    expect(backgroundSource).toContain('LOKA_WORLD_SKIN.character.groundingShadow');
    expect(backgroundSource).toContain('THREE.NormalBlending');
    expect(backgroundSource).not.toContain('0.12, 0.85, 0.78');
    expect(backgroundSource).not.toContain('Coherence-Emerald aura');
  });
});
