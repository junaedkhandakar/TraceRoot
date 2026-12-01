import '@testing-library/jest-dom/vitest';
import { beforeEach } from 'vitest';

// Ensure clean localStorage before every test
beforeEach(() => {
  localStorage.clear();
});
