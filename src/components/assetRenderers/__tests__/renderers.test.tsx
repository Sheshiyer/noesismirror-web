import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import {
  ReadingViewer,
  AudioViewer,
  VideoViewer,
  SlidesViewer,
  StudyViewer,
} from '../renderers';
import { renderers } from '../registry';
import type { Beacon, BeaconType } from '../../../types/world';

const makeBeacon = (type: BeaconType, assetUrl: string): Beacon => ({
  id: `${type}-beacon`,
  label: `${type} Beacon`,
  type,
  assetUrl,
  position: { x: 0, z: 0 },
  flower: 'lotus',
  summary: `Summary for ${type}`,
});

describe('assetRenderers', () => {
  it('exports a renderer for every BeaconType', () => {
    const expected: BeaconType[] = ['reading', 'audio', 'video', 'slides', 'study'];
    for (const type of expected) {
      expect(renderers[type]).toBeDefined();
    }
  });

  it('ReadingViewer renders an iframe and includes the assetUrl', () => {
    const beacon = makeBeacon('reading', '/reading.html');
    const { container } = render(<ReadingViewer beacon={beacon} />);
    const iframe = container.querySelector('iframe');
    expect(iframe).toBeTruthy();
    expect(iframe).toHaveAttribute('src', beacon.assetUrl);
  });

  it('ReadingViewer renders fallback text for non-HTML URLs', () => {
    const beacon = makeBeacon('reading', '/reading.md');
    const { container } = render(<ReadingViewer beacon={beacon} />);
    expect(container.querySelector('iframe')).toBeTruthy();
    expect(container.textContent).toContain(beacon.assetUrl);
  });

  it('AudioViewer renders an audio element and a fallback link with the assetUrl', () => {
    const beacon = makeBeacon('audio', '/audio.mp3');
    const { container } = render(<AudioViewer beacon={beacon} />);
    const audio = container.querySelector('audio');
    expect(audio).toBeTruthy();
    expect(audio).toHaveAttribute('src', beacon.assetUrl);
    const link = container.querySelector('a');
    expect(link).toBeTruthy();
    expect(link).toHaveAttribute('href', beacon.assetUrl);
  });

  it('VideoViewer renders a video element with the assetUrl', () => {
    const beacon = makeBeacon('video', '/video.mp4');
    const { container } = render(<VideoViewer beacon={beacon} />);
    const video = container.querySelector('video');
    expect(video).toBeTruthy();
    expect(video).toHaveAttribute('src', beacon.assetUrl);
  });

  it('SlidesViewer renders an iframe with the assetUrl', () => {
    const beacon = makeBeacon('slides', '/slides.pdf');
    const { container } = render(<SlidesViewer beacon={beacon} />);
    const iframe = container.querySelector('iframe');
    expect(iframe).toBeTruthy();
    expect(iframe).toHaveAttribute('src', beacon.assetUrl);
  });

  it('StudyViewer renders a pre/code block and the placeholder with the assetUrl', () => {
    const beacon = makeBeacon('study', '/study.md');
    const { container } = render(<StudyViewer beacon={beacon} />);
    expect(container.querySelector('article')).toBeTruthy();
    expect(container.querySelector('pre')).toBeTruthy();
    expect(container.querySelector('code')).toBeTruthy();
    expect(container.textContent).toContain(beacon.assetUrl);
    expect(container.textContent).toContain('Study guide content will load from:');
  });

  it('renderers can render each beacon type through the registry', () => {
    const cases: Array<{ type: BeaconType; selector: string }> = [
      { type: 'reading', selector: 'iframe' },
      { type: 'audio', selector: 'audio' },
      { type: 'video', selector: 'video' },
      { type: 'slides', selector: 'iframe' },
      { type: 'study', selector: 'pre' },
    ];

    for (const { type, selector } of cases) {
      const beacon = makeBeacon(type, `/${type}-asset`);
      const Renderer = renderers[type];
      const { container } = render(<Renderer beacon={beacon} />);
      expect(container.querySelector(selector)).toBeTruthy();
      expect(container.innerHTML).toContain(beacon.assetUrl);
    }
  });
});
