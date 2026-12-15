// Mock server action for Storybook: resolves like a successful action after a second.
// .storybook/main.mjs points every `action.js` import from src/ at mocks made with this.
import { fn } from 'storybook/test';

/**
 * @param {string} function_name - The server action's export name
 */
export function createMockAction(function_name) {
  return fn(async (...args) => {
    console.log(`Mock ${function_name} called with:`, args);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { success: true, message: `Mock ${function_name} completed successfully` };
  }).mockName(function_name);
}
