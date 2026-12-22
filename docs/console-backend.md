# Console data API (dashboards)

The Console dashboards read each customer's product data from a small AWS backend,
defined in [`infra/console-api.yaml`](../infra/console-api.yaml):

- **DynamoDB table** `datanexus-console-data`: pay per request, encrypted, with point-in-time
  backups. Kept even if the stack is deleted.
- **Lambda** `datanexus-console-read`: read-only. It checks the product is in the user's
  plan (Cognito group `product-a`..`d`, or `admin`) and returns only the user's own
  company's rows.
- **HTTP API** with a Cognito sign-in check: requests without a valid Console sign-in
  are refused before they reach the Lambda. Only `https://datanexuscore.com` may call it
  from a browser.

At pilot volume this costs close to nothing (pay per request, Lambda free tier).

Until there is data, or until the API is switched on, every product page shows
"No data yet".

## Which company a user belongs to

Each Console user gets a `company` attribute (a short id such as `acme`). All their
data is stored under that id, so colleagues from the same company see the same
dashboards, and nobody sees another company's data.

## One-time setup (AWS CloudShell, us-east-1)

```bash
POOL_ID=us-east-1_ObAYnzfsa
CLIENT_ID=57kd8kvlsiithhcg1am10o5m7b

# 1. Let users carry a company id.
aws cognito-idp add-custom-attributes --user-pool-id "$POOL_ID" \
  --custom-attributes Name=company,AttributeDataType=String,Mutable=true,StringAttributeConstraints="{MinLength=1,MaxLength=64}"

# 2. Create the table, Lambda and API.
curl -sO https://raw.githubusercontent.com/RGFard/datanexuscore-website/main/infra/console-api.yaml
aws cloudformation deploy --stack-name datanexus-console-api \
  --template-file console-api.yaml --capabilities CAPABILITY_IAM \
  --parameter-overrides UserPoolId="$POOL_ID" UserPoolClientId="$CLIENT_ID"

# 3. The API address, for the GitHub secret below.
aws cloudformation describe-stacks --stack-name datanexus-console-api \
  --query "Stacks[0].Outputs[?OutputKey=='ApiUrl'].OutputValue" --output text
```

Then add the repository secret `GATSBY_CONSOLE_API_URL` (GitHub > Settings > Secrets
and variables > Actions) with the address printed in step 3, and re-run the latest
deploy. The address is not secret; it only works for signed-in users.

## Giving a user their company

```bash
aws cognito-idp admin-update-user-attributes --user-pool-id "$POOL_ID" \
  --username someone@company.com --user-attributes Name=custom:company,Value=acme
```

The user sees it the next time they sign in. (The admin Customers page will do this
from the Console later.)

## Optional: check it end to end

Put one test row under your own company, open that product in the Console, then delete it.

```bash
aws cognito-idp admin-update-user-attributes --user-pool-id "$POOL_ID" \
  --username reza@datanexuscore.com --user-attributes Name=custom:company,Value=datanexus
# sign out and in again, then:
aws dynamodb put-item --table-name datanexus-console-data --item '{
  "pk":{"S":"datanexus#a"},"sk":{"S":"SUMMARY"},"updatedAt":{"S":"2026-12-18T12:00:00Z"},
  "tiles":{"L":[{"M":{"label":{"S":"Test"},"value":{"S":"1"},"note":{"S":"test row, delete me"}}}]}}'
# open /console/#a: the "Test" number shows instead of "No data yet". Then remove it:
aws dynamodb delete-item --table-name datanexus-console-data \
  --key '{"pk":{"S":"datanexus#a"},"sk":{"S":"SUMMARY"}}'
```

## Data format (for the products, when they send data)

| pk | sk | other fields |
| --- | --- | --- |
| `<company>#<a-d>` | `SUMMARY` | `tiles`: list of `{label, value, note}`; `updatedAt` (ISO time) |
| `<company>#<a-d>` | `EVENT#<ISO time>#<id>` | `time`, `title`, `detail`, `status`, `level` (`good`, `warning`, `critical` or `info`) |

How the products write this data (an ingest endpoint with per-customer keys) will be
added when the products are ready to send it.

## Demo account for the AI Safety Guard (product A)

A sign-in that only sees Safety Guard, filled from a plc-fence log. Run in CloudShell
after the setup above:

```bash
# 1. The demo user: Safety Guard only, company "demo", fixed password (no email needed).
aws cognito-idp admin-create-user --user-pool-id "$POOL_ID" --username demo@datanexuscore.com \
  --user-attributes Name=email,Value=demo@datanexuscore.com Name=email_verified,Value=true Name=custom:company,Value=demo \
  --message-action SUPPRESS
aws cognito-idp admin-set-user-password --user-pool-id "$POOL_ID" --username demo@datanexuscore.com \
  --password 'CHOOSE-A-PASSWORD' --permanent
aws cognito-idp admin-add-user-to-group --user-pool-id "$POOL_ID" --username demo@datanexuscore.com --group-name product-a

# 2. Its data: the built-in demo (the YouTube demo steps), or a real fence_log.jsonl.
curl -sO https://raw.githubusercontent.com/RGFard/datanexuscore-website/main/tools/console/load_fence_log.py
python3 load_fence_log.py --company demo --demo
# or: upload fence_log.jsonl to CloudShell (Actions > Upload file), then
# python3 load_fence_log.py --company demo --log fence_log.jsonl
```

Loading again replaces the demo's Safety Guard rows, so it can be refreshed any time.
