When reviewing Pull Requests in this banking repository:

- Flag any usage of `AsyncStorage` or unencrypted storage as a blocking security issue.
- Verify that every new API service call includes `X-Idempotency-Key` and `X-Device-Fingerprint`.
- Ensure no PII (`accountNumber`, `mpin`, `otp`, `cvv`) appears in console logs or error messages.
- Confirm that unit tests exist for both happy-path transactions and `BNK_*` error codes.
