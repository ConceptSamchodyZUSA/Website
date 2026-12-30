import { getNewYearState } from './newYear';

test('counts down to the upcoming year until the last second', () => {
  expect(getNewYearState(new Date(2026, 11, 31, 23, 59, 59, 500))).toMatchObject({
    year: 2027, isCelebrating: false, days: 0, hours: 0, minutes: 0, seconds: 1
  });
});

test('celebrates from midnight for the first week instead of restarting the countdown', () => {
  expect(getNewYearState(new Date(2027, 0, 1))).toMatchObject({ year: 2027, isCelebrating: true, days: 0 });
  expect(getNewYearState(new Date(2027, 0, 8))).toMatchObject({ year: 2028, isCelebrating: false });
});
