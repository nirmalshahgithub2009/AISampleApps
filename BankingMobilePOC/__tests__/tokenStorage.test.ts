import * as Keychain from 'react-native-keychain';
import { clearToken, getToken, storeToken } from '../src/security/tokenStorage';

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(),
  getGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

const mockedKeychain = jest.mocked(Keychain);

describe('tokenStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('stores a banking session token in the keychain', async () => {
    mockedKeychain.setGenericPassword.mockResolvedValue({
      service: 'BankingMobilePOC.banking-session',
      storage: 'test-storage',
    });

    await storeToken('test.jwt.token');

    expect(mockedKeychain.setGenericPassword).toHaveBeenCalledWith(
      'banking-session-jwt',
      'test.jwt.token',
      { service: 'BankingMobilePOC.banking-session' },
    );
  });

  it('rejects an empty token', async () => {
    await expect(storeToken('')).rejects.toThrow(
      'A valid banking session token is required.',
    );
  });

  it('retrieves the stored token', async () => {
    mockedKeychain.getGenericPassword.mockResolvedValue({
      service: 'BankingMobilePOC.banking-session',
      username: 'banking-session-jwt',
      password: 'test.jwt.token',
      storage: 'test-storage',
    });

    await expect(getToken()).resolves.toBe('test.jwt.token');
  });

  it('returns null when no token is stored', async () => {
    mockedKeychain.getGenericPassword.mockResolvedValue(false);

    await expect(getToken()).resolves.toBeNull();
  });

  it('clears the stored token', async () => {
    mockedKeychain.resetGenericPassword.mockResolvedValue(true);

    await clearToken();

    expect(mockedKeychain.resetGenericPassword).toHaveBeenCalledWith({
      service: 'BankingMobilePOC.banking-session',
    });
  });
});
