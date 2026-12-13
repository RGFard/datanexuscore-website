# Console sign-in setup (Amazon Cognito)

The Console at `/console/` signs people in with an Amazon Cognito user pool.
Accounts are invite-only: nobody can sign up from the website.

## One-time setup

Run in AWS CloudShell (or any terminal with the AWS CLI signed in to the site's account).
Use the same region as the rest of the site.

```bash
# 1. User pool: email is the username, only admins create accounts.
POOL_ID=$(aws cognito-idp create-user-pool \
  --pool-name datanexus-console \
  --username-attributes email \
  --auto-verified-attributes email \
  --admin-create-user-config '{"AllowAdminCreateUserOnly":true,"InviteMessageTemplate":{"EmailSubject":"Your DataNexus core Console account","EmailMessage":"Welcome to the DataNexus core Console. Sign in at https://datanexuscore.com/console/ with your email {username} and this temporary password: {####}. You will choose your own password the first time you sign in."}}' \
  --policies '{"PasswordPolicy":{"MinimumLength":8,"RequireUppercase":true,"RequireLowercase":true,"RequireNumbers":true,"RequireSymbols":false,"TemporaryPasswordValidityDays":7}}' \
  --account-recovery-setting '{"RecoveryMechanisms":[{"Priority":1,"Name":"verified_email"}]}' \
  --query UserPool.Id --output text)
echo "User pool id: $POOL_ID"

# 2. App client for the website (no secret: it runs in the browser).
CLIENT_ID=$(aws cognito-idp create-user-pool-client \
  --user-pool-id "$POOL_ID" \
  --client-name datanexus-website \
  --no-generate-secret \
  --explicit-auth-flows ALLOW_USER_SRP_AUTH ALLOW_REFRESH_TOKEN_AUTH \
  --prevent-user-existence-errors ENABLED \
  --query UserPoolClient.ClientId --output text)
echo "App client id: $CLIENT_ID"

# 3. One group per product, plus "admin" (sees every product).
for g in admin product-a product-b product-c product-d; do
  aws cognito-idp create-group --user-pool-id "$POOL_ID" --group-name "$g"
done
```

Then add two repository secrets in GitHub (Settings > Secrets and variables > Actions):

| Secret | Value |
| --- | --- |
| `GATSBY_COGNITO_USER_POOL_ID` | the user pool id printed above |
| `GATSBY_COGNITO_CLIENT_ID` | the app client id printed above |

These ids are public (every browser that signs in sees them); they are secrets only so
they live next to the other build settings. Until they are set, `/console/` says
sign-in isn't switched on yet.

## Adding a customer

```bash
EMAIL=someone@company.com
aws cognito-idp admin-create-user --user-pool-id "$POOL_ID" --username "$EMAIL" \
  --user-attributes Name=email,Value="$EMAIL" Name=email_verified,Value=true Name=given_name,Value=Firstname \
  --desired-delivery-mediums EMAIL
# Give them the products in their plan (one line per product):
aws cognito-idp admin-add-user-to-group --user-pool-id "$POOL_ID" --username "$EMAIL" --group-name product-a
```

They get an email with a temporary password and choose their own the first time they sign in.
A customer only sees the products whose groups they are in. Remove a product with
`admin-remove-user-from-group`; disable an account with `admin-disable-user`.

The same can be done by hand in the AWS console: Cognito > User pools > datanexus-console > Users / Groups.

## Notes

- Cognito's built-in email sender allows about 50 emails a day, enough for invites and
  password resets during pilots. Switch to Amazon SES before sending more.
- The Console pages are public files; hiding a product in the page is not what protects its
  data. Product dashboards must get their data from an API that checks the Cognito token
  (API Gateway with a Cognito authorizer) and the user's groups on every request.
