import { expect, it } from 'vitest';
import { checkAdmin } from './adminAuth';

// Made-up credentials, so the real ones never appear in the repository.
const digest = '659c498a47ba6caafea3ec47bc36c0c51efe030fa0250851aec87aabcf2056ba';

it('accepts only the matching username and password', async () => {
  expect(await checkAdmin(' Tester ', 'sample-pass', digest)).toBe(true);
  expect(await checkAdmin('tester', 'Sample-pass', digest)).toBe(false);
  expect(await checkAdmin('tester', '', digest)).toBe(false);
  expect(await checkAdmin('tester', 'sample-pass')).toBe(false);
});
