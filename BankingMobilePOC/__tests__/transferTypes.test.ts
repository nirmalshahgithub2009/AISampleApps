import {
  mapBankingError,
  type BankingErrorCode,
  type FundTransferRequest,
  type FundTransferResponse,
} from '../src/services/transferTypes';

describe('transferTypes', () => {
  it('maps every supported banking error code to a user-safe message', () => {
    const cases: ReadonlyArray<readonly [BankingErrorCode, string]> = [
      [
        'BNK_4001',
        'The beneficiary bank details are invalid or temporarily unavailable.',
      ],
      ['BNK_4002', 'Your daily transfer limit has been exceeded.'],
      ['BNK_4010', 'The MPIN entered is incorrect.'],
      [
        'BNK_5003',
        'The transfer status could not be confirmed. Please check the RRN before retrying.',
      ],
    ];

    for (const [code, expected] of cases) {
      expect(mapBankingError(code)).toBe(expected);
    }
  });

  it('does not expose unknown or malformed codes', () => {
    expect(mapBankingError('INTERNAL_STACK_TRACE')).toBe(
      'The transfer could not be completed. Please try again.',
    );
    expect(mapBankingError(undefined)).toBe(
      'The transfer could not be completed. Please try again.',
    );
  });

  it('supports the fund transfer request and response shapes', () => {
    const request: FundTransferRequest = {
      sourceAccountId: 'source-uuid',
      beneficiaryAccountNumber: '123456789',
      ifscCode: 'ABCD0123456',
      amount: 100,
      remarks: 'Invoice payment',
      mpin: 'encrypted-value',
    };

    const response: FundTransferResponse = {
      transactionId: 'transaction-id',
      rrn: '123456789012',
      status: 'SUCCESS',
      timestamp: '2026-12-07T00:00:00Z',
    };

    expect(request.amount).toBe(100);
    expect(response.status).toBe('SUCCESS');
  });
});
