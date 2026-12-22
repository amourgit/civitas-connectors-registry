export enum McpProtocol {
    SSE = 'sse',
    STREAMABLE_HTTP = 'streamable-http',
    SIMPLE_HTTP = 'http',
}

export enum McpAuthType {
    NONE = 'none',
    ACCESS_TOKEN = 'access_token',
    API_KEY = 'api_key',
    HEADERS = 'headers',
}

export type McpAuthConfig =
    | { type: McpAuthType.NONE }
    | { type: McpAuthType.ACCESS_TOKEN; accessToken: string }
    | { type: McpAuthType.API_KEY; apiKey: string; apiKeyHeader: string }
    | { type: McpAuthType.HEADERS; headers: Record<string, string> }

export function buildAuthHeaders(authConfig: McpAuthConfig): Record<string, string> {
    let headers: Record<string, string> = {}
    switch (authConfig.type) {
        case McpAuthType.NONE:
            break
        case McpAuthType.HEADERS: {
            headers = authConfig.headers
            break
        }
        case McpAuthType.ACCESS_TOKEN: {
            headers['Authorization'] = `Bearer ${authConfig.accessToken}`
            break
        }
        case McpAuthType.API_KEY: {
            const headerName = authConfig.apiKeyHeader
            headers[headerName] = authConfig.apiKey
            break
        }
    }
    return headers
}
