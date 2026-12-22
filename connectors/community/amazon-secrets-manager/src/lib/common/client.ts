import { SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { AssumeRoleWithWebIdentityCommand, STSClient } from '@aws-sdk/client-sts';
import { ServerContext } from '@civitas/connector-sdk';
import { SecretsAuthProps, SecretsOidcAuthProps } from './auth';

const AWS_STS_AUDIENCE = 'sts.amazonaws.com';

export function isOidcAuth(auth: SecretsAuthProps): auth is SecretsOidcAuthProps {
  return 'roleArn' in auth;
}

export async function resolveSecretsManagerClient({
  auth,
  server,
}: {
  auth: SecretsAuthProps;
  server: ServerContext;
}): Promise<SecretsManagerClient> {
  if (isOidcAuth(auth)) {
    const credentials = await getTemporaryCredentials({ auth, server });
    return new SecretsManagerClient({ credentials, region: auth.region });
  }
  return new SecretsManagerClient({
    region: auth.region,
    credentials: { accessKeyId: auth.accessKeyId, secretAccessKey: auth.secretAccessKey },
  });
}

export async function getTemporaryCredentials({
  auth,
  server,
  durationSeconds = DEFAULT_STS_DURATION_SECONDS,
}: {
  auth: SecretsOidcAuthProps;
  server: ServerContext;
  durationSeconds?: number;
}) {
  if (!auth.roleArn) {
    throw new Error('Role ARN is required for IAM Role authentication');
  }
  if (!AWS_REGION_REGEX.test(auth.region ?? '')) {
    throw new Error(`Invalid AWS region: ${auth.region}`);
  }
  const clampedDuration = Math.min(Math.max(durationSeconds, MIN_STS_DURATION_SECONDS), MAX_STS_DURATION_SECONDS);


  const token = await resolveOidcToken({ server });

  const sts = new STSClient({
    region: auth.region,
    maxAttempts: 2,
    requestHandler: { requestTimeout: STS_REQUEST_TIMEOUT_MS, connectionTimeout: STS_CONNECT_TIMEOUT_MS },
  });
  const { Credentials } = await sts.send(
    new AssumeRoleWithWebIdentityCommand({
      RoleArn: auth.roleArn,
      RoleSessionName: 'connector-execution',
      WebIdentityToken: token,
      DurationSeconds: clampedDuration,
    }),
  );
  if (!Credentials?.AccessKeyId || !Credentials.SecretAccessKey) {
    throw new Error('Failed to assume role: no credentials returned');
  }
  const credentials = {
    accessKeyId: Credentials.AccessKeyId,
    secretAccessKey: Credentials.SecretAccessKey,
    sessionToken: Credentials.SessionToken,
  };
  return credentials;
}

async function resolveOidcToken({ server }: { server: ServerContext }): Promise<string> {
  if (server.mintOidcToken) {
    return server.mintOidcToken({ audience: AWS_STS_AUDIENCE });
  }
  throw new Error("L'authentification OIDC est indisponible : l'hôte ne fournit pas de jeton d'identité (capacité identity:oidc).");
}

function sweepExpiredCredentials() {
  const now = Date.now();
  for (const [key, value] of credentialsCache) {
    if (value.expiresAtMS <= now) {
      credentialsCache.delete(key);
    }
  }
}

const DEFAULT_STS_DURATION_SECONDS = 3600;
const CREDENTIALS_EXPIRY_MARGIN_MS = 5 * 60 * 1000;
const credentialsCache = new Map<string, CachedCredentials>();

const AWS_REGION_REGEX = /^[a-z]{2}(-[a-z]+)+-\d$/;
const STS_REQUEST_TIMEOUT_MS = 10_000;
const STS_CONNECT_TIMEOUT_MS = 5_000;

export const MIN_STS_DURATION_SECONDS = 900;
export const MAX_STS_DURATION_SECONDS = 43200;

type TemporaryCredentials = {
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string | undefined;
};

type CachedCredentials = {
  credentials: TemporaryCredentials;
  expiresAtMS: number;
};
