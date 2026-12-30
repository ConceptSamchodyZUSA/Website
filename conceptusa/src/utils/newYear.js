const CELEBRATION_DAYS = 7;

export const getNewYearState = (now = new Date()) => {
  const isCelebrating = now.getMonth() === 0 && now.getDate() <= CELEBRATION_DAYS;
  const year = isCelebrating ? now.getFullYear() : now.getFullYear() + 1;
  const remaining = isCelebrating ? 0 : Math.ceil((new Date(year, 0, 1) - now) / 1000);

  return {
    year,
    isCelebrating,
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60
  };
};
