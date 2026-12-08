# Internal Banking Security & RBI Digital Payment Controls (v4.2)

## Mandatory Controls for Mobile Fund Transfers

1. **Cooling-Off Period for New Beneficiaries:** Transfers to newly added beneficiaries within the first 30 minutes are capped at INR 50,000 (overrides the standard INR 5,00,000 IMPS limit).
2. **Device Binding & Root/Jailbreak Check:** Every transaction payload must verify device integrity (`isDeviceCompromised === false`) before invoking the transfer API.
3. **Audit Trail Masking:** Client-side telemetry events must mask account numbers to show only the last 4 digits (`XXXXXX1234`).
4. **Session Timeout:** Idle banking sessions must lock after 180 seconds and clear in-memory MPIN/session state.
