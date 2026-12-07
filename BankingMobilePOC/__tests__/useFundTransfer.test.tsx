import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { useFundTransfer } from '../src/features/transfer/useFundTransfer';
import { fundTransfer } from '../src/services/fundTransferService';
import type { FundTransferRequest } from '../src/services/transferTypes';

jest.mock('../src/services/fundTransferService', () => {
  class FundTransferError extends Error {}
  return {
    FundTransferError,
    fundTransfer: jest.fn(),
  };
});

const mockedFundTransfer = jest.mocked(fundTransfer);

interface HarnessProps {
  readonly onRender: (hook: ReturnType<typeof useFundTransfer>) => void;
}

function Harness({ onRender }: HarnessProps): React.JSX.Element {
  onRender(useFundTransfer('device-1'));
  return <></>;
}

const request: FundTransferRequest = {
  sourceAccountId: 'source-uuid',
  beneficiaryAccountNumber: '123456789012',
  ifscCode: 'ABCD0123456',
  amount: 250,
  remarks: 'Test transfer',
  mpin: '123456',
};

describe('useFundTransfer', () => {
  beforeEach(() => jest.clearAllMocks());

  it('exposes a successful transfer response', async () => {
    mockedFundTransfer.mockResolvedValue({
      transactionId: 'txn-1',
      rrn: '123456789012',
      status: 'SUCCESS',
      timestamp: '2026-12-07T00:00:00Z',
    });

    let hook: ReturnType<typeof useFundTransfer> = {
      isLoading: false,
      response: null,
      error: null,
      submit: async () => undefined,
    };
    await ReactTestRenderer.act(async () => {
      ReactTestRenderer.create(
        <Harness
          onRender={value => {
            hook = value;
          }}
        />,
      );
    });

    await ReactTestRenderer.act(async () => {
      await hook.submit(request);
    });

    expect(hook.response.transactionId).toBe('txn-1');
    expect(hook.error).toBeNull();
  });
});
