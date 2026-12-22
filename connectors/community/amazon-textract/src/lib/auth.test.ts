import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));

vi.mock('@aws-sdk/client-sts', () => ({
  STSClient: vi.fn(function () { return { send: sendMock } }),
  AssumeRoleWithWebIdentityCommand: vi.fn(function (input: unknown) { return { input } }),
}));

import { HostContextError } from '@civitas/connector-sdk';
import { amazonTextractOidcAuth } from './auth';
import { createS3Client, createTextractClient } from './common';

const mintOidcToken = vi.fn();

const validationServer = {
  publicUrl: 'http://127.0.0.1:4200/api/',
  mintOidcToken,
};

const runtimeServer = {
  publicUrl: 'http://127.0.0.1:4200/api/',
  mintOidcToken: async () => 'engine-oidc-token',
};

const stsCredentials = {
  Credentials: {
    AccessKeyId: 'ASIATEMP',
    SecretAccessKey: 'temp-secret',
    SessionToken: 'temp-session',
    Expiration: new Date(Date.now() + 3_600_000),
  },
};

describe('amazonTextractOidcAuth.validate', () => {
  beforeEach(() => {
    sendMock.mockReset();
    mintOidcToken.mockReset();
    mintOidcToken.mockResolvedValue('signed-oidc-token');
  });

  it('rejects a malformed role ARN without calling AWS', async () => {
    const result = await amazonTextractOidcAuth.validate?.({
      auth: { roleArn: 'not-an-arn', region: 'us-east-1' },
      server: validationServer,
    });

    expect(result).toEqual({
      valid: false,
      error: 'Invalid IAM Role ARN format. Expected: arn:aws:iam::123456789012:role/RoleName',
    });
    expect(mintOidcToken).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('rejects a region that is not an AWS region before reaching AWS', async () => {
    const result = await amazonTextractOidcAuth.validate?.({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/valid-shape', region: 'us-east-1.evil.com' },
      server: validationServer,
    });

    expect(result).toEqual({ valid: false, error: 'Invalid AWS region: us-east-1.evil.com' });
    expect(mintOidcToken).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('returns the STS error when the role cannot be assumed', async () => {
    const stsError = new Error('Not authorized to perform sts:AssumeRoleWithWebIdentity');
    stsError.name = 'AccessDenied';
    sendMock.mockRejectedValue(stsError);

    const result = await amazonTextractOidcAuth.validate?.({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/untrusted', region: 'us-east-1' },
      server: validationServer,
    });

    expect(result).toEqual({
      valid: false,
      error: 'AccessDenied: Not authorized to perform sts:AssumeRoleWithWebIdentity',
    });
    expect(mintOidcToken).toHaveBeenCalledWith({ audience: 'sts.amazonaws.com' });
    expect(sendMock.mock.calls[0][0].input).toMatchObject({
      RoleArn: 'arn:aws:iam::123456789012:role/untrusted',
      WebIdentityToken: 'signed-oidc-token',
    });
  });

  it('re-throws HostContextError so an engine failure is not reported as an invalid connection', async () => {
    mintOidcToken.mockRejectedValue(new HostContextError('Failed to get OIDC token: Forbidden'));

    await expect(
      amazonTextractOidcAuth.validate?.({
        auth: { roleArn: 'arn:aws:iam::123456789012:role/token-endpoint-down', region: 'us-east-1' },
        server: validationServer,
      }),
    ).rejects.toBeInstanceOf(HostContextError);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('accepts when the role assumption succeeds', async () => {
    sendMock.mockResolvedValue(stsCredentials);

    const result = await amazonTextractOidcAuth.validate?.({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/assumable-role', region: 'us-east-1' },
      server: validationServer,
    });

    expect(result).toEqual({ valid: true });
  });
});

describe('createTextractClient', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    sendMock.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses temporary credentials from the assumed role for an OIDC connection', async () => {
    sendMock.mockResolvedValue(stsCredentials);

    const client = await createTextractClient({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/textract', region: 'eu-west-1' },
      server: runtimeServer,
    });

    expect(sendMock.mock.calls[0][0].input).toMatchObject({
      RoleArn: 'arn:aws:iam::123456789012:role/textract',
      WebIdentityToken: 'engine-oidc-token',
    });
    await expect(client.config.credentials()).resolves.toMatchObject({
      accessKeyId: 'ASIATEMP',
      secretAccessKey: 'temp-secret',
      sessionToken: 'temp-session',
    });
    await expect(client.config.region()).resolves.toBe('eu-west-1');
  });

  it('uses the static keys for an access key connection without calling STS', async () => {
    const client = await createTextractClient({
      auth: { accessKeyId: 'AKIASTATIC', secretAccessKey: 'static-secret', region: 'us-east-2' },
      server: runtimeServer,
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
    await expect(client.config.credentials()).resolves.toMatchObject({
      accessKeyId: 'AKIASTATIC',
      secretAccessKey: 'static-secret',
    });
  });

  it('refreshes credentials that are close to expiry so long-running actions keep working', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ token: 'engine-oidc-token' }) });
    sendMock
      .mockResolvedValueOnce({
        Credentials: { ...stsCredentials.Credentials, AccessKeyId: 'ASIASTALE', Expiration: new Date(Date.now() + 60_000) },
      })
      .mockResolvedValueOnce({
        Credentials: { ...stsCredentials.Credentials, AccessKeyId: 'ASIAFRESH', Expiration: new Date(Date.now() + 3_600_000) },
      });

    const client = await createTextractClient({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/refreshing', region: 'us-east-1' },
      server: runtimeServer,
    });

    await expect(client.config.credentials()).resolves.toMatchObject({ accessKeyId: 'ASIAFRESH' });
    expect(sendMock).toHaveBeenCalledTimes(2);
  });
});

describe('createS3Client', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    sendMock.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gives the S3 client the assumed role credentials for an OIDC connection', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ token: 'engine-oidc-token' }) });
    sendMock.mockResolvedValue(stsCredentials);

    const s3 = await createS3Client({
      auth: { roleArn: 'arn:aws:iam::123456789012:role/textract-uploads', region: 'eu-north-1' },
      server: runtimeServer,
    });

    expect(sendMock.mock.calls[0][0].input).toMatchObject({
      RoleArn: 'arn:aws:iam::123456789012:role/textract-uploads',
      WebIdentityToken: 'engine-oidc-token',
    });
    await expect(s3.config.credentials()).resolves.toMatchObject({
      accessKeyId: 'ASIATEMP',
      secretAccessKey: 'temp-secret',
      sessionToken: 'temp-session',
    });
    await expect(s3.config.region()).resolves.toBe('eu-north-1');
  });

  it('does not share credentials between calls: each client assumes the role again', async () => {
    sendMock.mockResolvedValue(stsCredentials);
    const params = {
      auth: { roleArn: 'arn:aws:iam::123456789012:role/no-cache', region: 'us-east-1' },
      server: runtimeServer,
    };

    await createTextractClient(params);
    await createTextractClient(params);

    expect(sendMock).toHaveBeenCalledTimes(2);
  });

  it('fails before calling STS when the host provides no identity', async () => {
    await expect(
      createTextractClient({
        auth: { roleArn: 'arn:aws:iam::123456789012:role/no-identity', region: 'us-east-1' },
        server: { publicUrl: 'http://127.0.0.1:4200/api/' },
      }),
    ).rejects.toThrow(/OIDC/);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('propagates a failure of the identity provider without calling STS', async () => {
    await expect(
      createTextractClient({
        auth: { roleArn: 'arn:aws:iam::123456789012:role/token-denied', region: 'us-east-1' },
        server: { publicUrl: 'http://127.0.0.1:4200/api/', mintOidcToken: async () => { throw new Error('identity denied'); } },
      }),
    ).rejects.toThrow('identity denied');
    expect(sendMock).not.toHaveBeenCalled();
  });
});
