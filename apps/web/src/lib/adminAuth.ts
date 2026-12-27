// Demo gate only. Anyone who can open the site can read this code and the browser data,
// so real admin security has to come from the backend (Milestone 2).
const expected = 'c6bc331692337064fa53849c82f1f963bf0a94b1fd0ab385ac212d79b14b154e';
const key = 'shopops:admin';

async function digestOf(username: string, password: string) {
  const bytes = new TextEncoder().encode(`shopops-admin:${username.trim().toLowerCase()}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const checkAdmin = async (username: string, password: string, digest = expected) => (await digestOf(username, password)) === digest;

// Session storage: closing the tab signs the admin out.
export const isAdmin = () => sessionStorage.getItem(key) === 'yes';
export const setAdmin = (on: boolean) => (on ? sessionStorage.setItem(key, 'yes') : sessionStorage.removeItem(key));
