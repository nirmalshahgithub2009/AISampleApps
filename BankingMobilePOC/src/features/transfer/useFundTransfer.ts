import { useCallback, useState } from 'react';
import {
  FundTransferError,
  fundTransfer,
} from '../../services/fundTransferService';
import type {
  FundTransferRequest,
  FundTransferResponse,
} from '../../services/transferTypes';

export interface FundTransferState {
  readonly isLoading: boolean;
  readonly response: FundTransferResponse | null;
  readonly error: string | null;
}

export function useFundTransfer(deviceFingerprint: string) {
  const [state, setState] = useState<FundTransferState>({
    isLoading: false,
    response: null,
    error: null,
  });

  const submit = useCallback(
    async (request: FundTransferRequest): Promise<void> => {
      setState({ isLoading: true, response: null, error: null });

      try {
        const idempotencyKey = createUuidV4();
        const response = await fundTransfer(request, {
          deviceFingerprint,
          idempotencyKey,
        });
        setState({ isLoading: false, response, error: null });
      } catch (error: unknown) {
        const message =
          error instanceof FundTransferError
            ? error.message
            : 'The transfer could not be completed. Please try again.';
        setState({ isLoading: false, response: null, error: message });
      }
    },
    [deviceFingerprint],
  );

  return { ...state, submit };
}

function createUuidV4(): string {
  const bytes = new Uint8Array(16);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex
    .slice(6, 8)
    .join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10).join('')}`;
}
