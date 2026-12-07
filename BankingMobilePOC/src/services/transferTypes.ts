export type TransferEndpoint = '/api/v2/transfers/imps';
export type TransferMethod = 'POST';

export interface FundTransferHeaders {
  readonly Authorization: `Bearer ${string}`;
  readonly 'X-Device-Fingerprint': string;
  readonly 'X-Idempotency-Key': string;
}

export interface FundTransferRequest {
  readonly sourceAccountId: string;
  readonly beneficiaryAccountNumber: string;
  readonly ifscCode: string;
  readonly amount: number;
  readonly remarks: string;
  readonly mpin: string;
}

export type TransferStatus = 'SUCCESS' | 'PENDING';

export interface FundTransferResponse {
  readonly transactionId: string;
  readonly rrn: string;
  readonly status: TransferStatus;
  readonly timestamp: string;
}

export type BankingErrorCode =
  | 'BNK_4001'
  | 'BNK_4002'
  | 'BNK_4010'
  | 'BNK_5003';

export interface BankingErrorResponse {
  readonly code: BankingErrorCode;
  readonly message?: string;
}

const BANKING_ERROR_MESSAGES: Readonly<Record<BankingErrorCode, string>> = {
  BNK_4001:
    'The beneficiary bank details are invalid or temporarily unavailable.',
  BNK_4002: 'Your daily transfer limit has been exceeded.',
  BNK_4010: 'The MPIN entered is incorrect.',
  BNK_5003:
    'The transfer status could not be confirmed. Please check the RRN before retrying.',
};

export function mapBankingError(code: unknown): string {
  if (typeof code !== 'string') {
    return 'The transfer could not be completed. Please try again.';
  }

  if (Object.prototype.hasOwnProperty.call(BANKING_ERROR_MESSAGES, code)) {
    return BANKING_ERROR_MESSAGES[code as BankingErrorCode];
  }

  return 'The transfer could not be completed. Please try again.';
}
