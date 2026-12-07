from mcp.server.mcpserver import MCPServer
import json

# Initialize the MCP Server (v2 SDK)
mcp = MCPServer("CoreBankingSpecServer")

API_CONTRACTS = {
    "fund_transfer": {
        "endpoint": "/api/v2/transfers/imps",
        "method": "POST",
        "headers": {
            "Authorization": "Bearer <JWT>",
            "X-Device-Fingerprint": "string (required)",
            "X-Idempotency-Key": "UUIDv4 (required)"
        },
        "request_body": {
            "sourceAccountId": "string (UUID)",
            "beneficiaryAccountNumber": "string (9-18 digits)",
            "ifscCode": "string (11 chars, regex: ^[A-Z]{4}0[A-Z0-9]{6}$)",
            "amount": "number (min: 1, max: 500000)",
            "remarks": "string (max 50 chars)",
            "mpin": "string (6 digits, encrypted)"
        },
        "response_200": {
            "transactionId": "string",
            "rrn": "string (12-digit Reference Number)",
            "status": "SUCCESS | PENDING",
            "timestamp": "ISO-8601 string"
        }
    },
    "account_summary": {
        "endpoint": "/api/v2/accounts/summary",
        "method": "GET",
        "response_200": {
            "accounts": [
                {
                    "accountId": "string",
                    "maskedNumber": "string (e.g., XXXXXX4821)",
                    "accountType": "SAVINGS | CURRENT",
                    "availableBalance": "number",
                    "currency": "INR"
                }
            ]
        }
    }
}

ERROR_CODES = {
    "BNK_4001": "Invalid IFSC format or beneficiary bank offline.",
    "BNK_4002": "Daily IMPS transfer limit of INR 5,00,000 exceeded.",
    "BNK_4010": "Invalid MPIN. Account locks after 3 failed attempts.",
    "BNK_5003": "Core banking CBS timeout. Check transaction status using RRN before retrying."
}

@mcp.tool()
def get_api_contract(feature_name: str) -> str:
    """Fetch the exact Core Banking REST API contract, required headers, and payload schema.
    Valid feature_name values: 'fund_transfer', 'account_summary'."""
    contract = API_CONTRACTS.get(feature_name.lower())
    if not contract:
        return f"Unknown feature '{feature_name}'. Available: {list(API_CONTRACTS.keys())}"
    return json.dumps(contract, indent=2)

@mcp.tool()
def get_banking_error_codes() -> str:
    """Fetch official Core Banking error codes and user-safe error messages."""
    return json.dumps(ERROR_CODES, indent=2)

if __name__ == "__main__":
    mcp.run()