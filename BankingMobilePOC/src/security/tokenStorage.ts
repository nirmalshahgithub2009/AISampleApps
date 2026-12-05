import * as Keychain from 'react-native-keychain';

const BANKING_SESSION_SERVICE = 'BankingMobilePOC.banking-session';
const SESSION_ACCOUNT = 'banking-session-jwt';

export async function storeToken(token: string): Promise<void> {
  if (!token || token.trim().length === 0) {
    throw new Error('A valid banking session token is required.');
  }

  const result = await Keychain.setGenericPassword(SESSION_ACCOUNT, token, {
    service: BANKING_SESSION_SERVICE,
  });

  if (!result) {
    throw new Error('Unable to store the banking session securely.');
  }
}

export async function getToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: BANKING_SESSION_SERVICE,
  });

  return credentials ? credentials.password : null;
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: BANKING_SESSION_SERVICE,
  });
}

export const storeSessionToken = storeToken;
export const getSessionToken = getToken;
export const removeSessionToken = clearToken;
