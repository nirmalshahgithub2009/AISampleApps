name: build-banking-feature
description: End-to-end architectural workflow for building a secure React Native banking screen with MCP API integration, state hook, and Jest unit tests.

---

# Mobile Banking Feature Implementation Workflow

Whenever the user asks to build a new banking screen or feature, execute these 5 phases strictly in order:

## Phase 1: Contract Discovery (MCP)

- Call `get_api_contract` and `get_banking_error_codes` from the `core-banking-spec` MCP server before writing any code.
- Do not invent request fields, headers, or error codes.

## Phase 2: Service & Security Layer (`src/services/`)

- Create `<featureName>Service.ts` using strict TypeScript types.
- Retrieve the JWT token via `src/security/tokenStorage.ts` (`react-native-keychain`).
- Attach `X-Device-Fingerprint` and a generated `X-Idempotency-Key` header on all `POST` mutations.
- Map all `BNK_*` error codes to user-safe messages using the MCP error catalog.

## Phase 3: Custom State Hook (`src/features/<featureName>/use<FeatureName>.ts`)

- Encapsulate loading, validation (e.g., IFSC regex `^[A-Z]{4}0[A-Z0-9]{6}$`, amount bounds), and API submission state inside a custom React hook.
- Never log sensitive user inputs (`mpin`, `accountNumber`, `otp`) to `console.*`.

## Phase 4: React Native UI Screen (`src/features/<featureName>/<FeatureName>Screen.tsx`)

- Build a clean, accessible functional component using `StyleSheet.create`.
- Enforce `secureTextEntry={true}` and `autoComplete="off"` on MPIN and account number `TextInput` fields.
- Display the 12-digit `rrn` (Reference Number) on transaction success.

## Phase 5: Automated Testing & Verification (`__tests__/`)

- Create `__tests__/<featureName>.test.ts` covering:
  1. Valid transaction submission & RRN rendering.
  2. Client-side validation failure (e.g., invalid IFSC or amount > ₹5,00,000).
  3. Core banking error handling (e.g., `BNK_4010` invalid MPIN).
- Run `npm test -- __tests__/<featureName>.test.ts` in the terminal and fix any failures before finishing.
