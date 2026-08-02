process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.test.smartpresence.dev';

// Clerk's native singleton starts a MessagePort during module import. Unit tests
// exercise our UI and API boundaries with explicit mocks, so keep the provider
// inert here and avoid leaking that native transport handle after Jest completes.
jest.mock('@clerk/expo', () => {
  const React = require('react');
  return {
    ClerkProvider: ({ children }) => React.createElement(React.Fragment, null, children),
    useAuth: () => ({
      isLoaded: true,
      isSignedIn: true,
      getToken: jest.fn().mockResolvedValue('test-token'),
      signOut: jest.fn().mockResolvedValue(undefined),
    }),
    useUser: () => ({ isLoaded: true, user: null }),
  };
});
