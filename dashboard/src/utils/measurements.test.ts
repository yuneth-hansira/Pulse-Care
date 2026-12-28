import { describe, expect, it } from 'vitest';
import {
  formatBatteryPercent,
  formatBloodPressure,
  formatHeartRate,
  formatSteps,
} from './measurements';

describe('measurement formatters', () => {
  it('formats valid readings with units', () => {
    expect(formatHeartRate(72.4)).toEqual({
      available: true,
      value: '72',
      unit: 'bpm',
      text: '72 bpm',
    });
    expect(formatBloodPressure(125, 78)).toEqual({
      available: true,
      value: '125/78',
      unit: 'mmHg',
      text: '125/78 mmHg',
    });
    expect(formatBatteryPercent(82)).toEqual({
      available: true,
      value: '82',
      unit: '%',
      text: '82%',
    });
    expect(formatSteps(1420)).toEqual({
      available: true,
      value: '1,420',
      unit: 'steps',
      text: '1,420 steps',
    });
  });

  it('never displays missing readings as zero', () => {
    expect(formatHeartRate(null)).toMatchObject({
      available: false,
      value: '—',
      text: 'Unavailable',
    });
    expect(formatHeartRate(undefined)).toMatchObject({ available: false, text: 'Unavailable' });
    expect(formatBloodPressure(120, null)).toMatchObject({ available: false, text: 'Unavailable' });
    expect(formatBatteryPercent(null)).toMatchObject({ available: false, text: 'Unavailable' });
    expect(formatSteps(Number.NaN)).toMatchObject({ available: false, text: 'Unavailable' });
  });
});
