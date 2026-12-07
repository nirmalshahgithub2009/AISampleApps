import { getToken } from '../security/tokenStorage';
import {
  mapBankingError,
  type BankingErrorResponse,
  type FundTransferRequest,
  type FundTransferResponse,
  type TransferEndpoint,
} from './transferTypes';

export const FUND_TRANSFER_ENDPOINT: TransferEndpoint =
  '/api/v2/transfers/imps';

export interface FundTransferOptions {
  readonly deviceFingerprint: string;
  readonly idempotencyKey: string;
  readonly baseUrl?: string;
}

export class FundTransferError extends Error {
  public readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = 'FundTransferError';
    this.code = code;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseTransferResponse(value: unknown): FundTransferResponse {
  if (!isRecord(value)) {
    throw new FundTransferError(
      'The transfer response was invalid. Please try again.',
    );
  }

  const { transactionId, rrn, status, timestamp } = value;
  if (
    typeof transactionId !== 'string' ||
    typeof rrn !== 'string' ||
    (status !== 'SUCCESS' && status !== 'PENDING') ||
    typeof timestamp !== 'string'
  ) {
    throw new FundTransferError(
      'The transfer response was invalid. Please try again.',
    );
  }

  return { transactionId, rrn, status, timestamp };
}

async function readErrorResponse(
  response: Response,
): Promise<BankingErrorResponse | null> {
  try {
    const value: unknown = await response.json();
    if (!isRecord(value) || typeof value.code !== 'string') {
      return null;
    }
    return {
      code: value.code as BankingErrorResponse['code'],
      message: typeof value.message === 'string' ? value.message : undefined,
    };
  } catch {
    return null;
  }
}

export async function fundTransfer(
  request: FundTransferRequest,
  options: FundTransferOptions,
): Promise<FundTransferResponse> {
  if (!options.deviceFingerprint.trim()) {
    throw new FundTransferError('Device verification is unavailable.');
  }
  if (!options.idempotencyKey.trim()) {
    throw new FundTransferError('Unable to secure this transfer request.');
  }

  const token = await getToken();
  if (!token) {
    throw new FundTransferError('Please sign in again to continue.');
  }

  const baseUrl = options.baseUrl ?? '';
  const response = await fetch(`${baseUrl}${FUND_TRANSFER_ENDPOINT}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'X-Device-Fingerprint': options.deviceFingerprint,
      'X-Idempotency-Key': options.idempotencyKey,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorResponse = await readErrorResponse(response);
    const code = errorResponse?.code;
    throw new FundTransferError(mapBankingError(code), code);
  }

  const value: unknown = await response.json();
  return parseTransferResponse(value);
}
