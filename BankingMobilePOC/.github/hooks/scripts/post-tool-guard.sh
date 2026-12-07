#!/bin/bash

# Check src/ for PII or credentials being passed to console.*
if [ -d "src" ]; then
  VIOLATIONS=$(grep -rnE "console\.(log|warn|error|info).*([aA]ccountNumber|[mM]pin|[cC]vv|[oO]tp|[pP]assword|[tT]oken)" src/)
  if [ -n "$VIOLATIONS" ]; then
    echo "SECURITY HOOK VIOLATION: Sensitive banking PII detected in console logs:" >&2
    echo "$VIOLATIONS" >&2
    echo "Remove all sensitive fields from console statements immediately." >&2
    exit 2
  fi
fi

# Run fast TypeScript type-checking to catch type errors immediately
npx tsc --noEmit
if [ $? -ne 0 ]; then
  echo "QUALITY HOOK VIOLATION: TypeScript compilation failed. Fix type errors before proceeding." >&2
  exit 2
fi

exit 0
