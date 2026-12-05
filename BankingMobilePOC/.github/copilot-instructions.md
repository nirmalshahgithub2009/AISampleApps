# Enterprise Mobile Banking Architecture & Security Standards

## Tech Stack & Coding Standards

- Framework: React Native with strict TypeScript (`strict: true`). No `any` types allowed.
- Functional components with hooks only. Separate UI (`*Screen.tsx`) from business logic (`use*.ts`) and API services (`*Service.ts`).
- Styling: Use `StyleSheet.create` with a centralized design token theme.

## Banking Security Mandates (Non-Negotiable)

1. **Zero Sensitive Storage in Plaintext:** Never use `AsyncStorage` for tokens, PINs, account numbers, or PII. Always use `react-native-keychain`.
2. **Zero PII Logging:** Never pass `accountNumber`, `ifsc`, `cvv`, `mpin`, `otp`, or `token` into `console.log`, `console.warn`, or `console.error`.
3. **Input Masking:** All MPIN, OTP, and account number inputs must set `secureTextEntry={true}` and `autoComplete="off"`.
4. **Error Handling:** Never expose raw backend stack traces or HTTP status codes directly in UI alerts; map them to user-safe banking error messages.

## Verification Rule

- Every new service or hook must include a corresponding Jest unit test in `__tests__/`.
