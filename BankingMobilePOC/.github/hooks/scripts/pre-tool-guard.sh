#!/bin/bash
# Read JSON payload from Copilot via stdin
PAYLOAD=$(cat)

# Block reading or printing .env files via terminal
if echo "$PAYLOAD" | grep -qE "(\.env|id_rsa|keychain)"; then
  echo "BLOCKED BY BANKING POLICY: Direct terminal access to secret files (.env/keys) is prohibited." >&2
  exit 2
fi

# Block unapproved HTTP/storage libraries (e.g., axios without wrapper, async-storage)
if echo "$PAYLOAD" | grep -qE "(npm install|yarn add).*(@react-native-async-storage/async-storage)"; then
  echo "BLOCKED BY BANKING POLICY: AsyncStorage is banned for banking apps. Use react-native-keychain instead." >&2
  exit 2
fi

exit 0
