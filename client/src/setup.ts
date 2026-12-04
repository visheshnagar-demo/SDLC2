import '@testing-library/jest-dom';

// Global ResizeObserver mock for jsdom
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
