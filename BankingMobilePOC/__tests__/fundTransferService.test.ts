import { getToken } from '../src/security/tokenStorage';
import { fundTransfer } from '../src/services/fundTransferService';
import type { FundTransferRequest } from '../src/services/transferTypes';

jest.mock('../src/security/tokenStorage', () => ({
  getToken: jest.fn(),
}));

const mockedGetToken = jest.mocked(getToken);

const request: FundTransferRequest = {
  sourceAccountId: 'source-uuid',
  beneficiaryAccountNumber: '123456789012',
  ifscCode: 'ABCD0123456',
  amount: 250,
  remarks: 'Test transfer',
  mpin: '123456',
};

describe('fundTransferService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('posts an IMPS transfer and parses a successful response', async () => {
    mockedGetToken.mockResolvedValue('test.jwt.token');
    const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          transactionId: 'txn-1',
          rrn: '123456789012',
          status: 'SUCCESS',
          timestamp: '2026-12-07T00:00:00Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(
      fundTransfer(request, {
        deviceFingerprint: 'device-1',
        idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
      }),
    ).resolves.toMatchObject({ status: 'SUCCESS', rrn: '123456789012' });

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/v2/transfers/imps',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test.jwt.token',
          'X-Device-Fingerprint': 'device-1',
          'X-Idempotency-Key': '550e8400-e29b-41d4-a716-446655440000',
        }),
      }),
    );
  });

  it('maps a known banking error without exposing raw backend details', async () => {
    mockedGetToken.mockResolvedValue('test.jwt.token');
    jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(JSON.stringify({ code: 'BNK_4010' }), { status: 401 }),
      );

    await expect(
      fundTransfer(request, {
        deviceFingerprint: 'device-1',
        idempotencyKey: '550e8400-e29b-41d4-a716-446655440000',
      }),
    ).rejects.toThrow('The MPIN entered is incorrect.');
  });
});
