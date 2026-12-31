// Feeds the pointer position to the `.surface` hover glow.
export const trackSpotlight = (event) => {
  const { left, top } = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - top}px`);
};
