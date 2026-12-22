// Heuristique : un identifiant de modèle OpenAI désigne-t-il un modèle de conversation ?
export function isChatModelId({ modelId }: { modelId: string }): boolean {
    const baseModelId = fineTuneBaseModelId({ modelId: modelId.trim().toLowerCase() })
    if (NON_CHAT_MODEL_IDS.includes(baseModelId)) {
        return false
    }
    if (NON_CHAT_MODEL_ID_PREFIXES.some((prefix) => baseModelId.startsWith(prefix))) {
        return false
    }
    if (NON_CHAT_MODEL_ID_FRAGMENTS.some((fragment) => baseModelId.includes(fragment))) {
        return false
    }
    const idTokens = baseModelId.split(MODEL_ID_TOKEN_SEPARATOR)
    return !NON_CHAT_MODEL_ID_TOKENS.some((token) => idTokens.includes(token))
}

function fineTuneBaseModelId({ modelId }: { modelId: string }): string {
    if (modelId.startsWith(FINE_TUNE_PREFIX)) {
        return modelId.split(FINE_TUNE_SEGMENT_SEPARATOR)[1] ?? modelId
    }
    const azureFineTuneStart = modelId.indexOf(AZURE_FINE_TUNE_INFIX)
    return azureFineTuneStart > 0 ? modelId.slice(0, azureFineTuneStart) : modelId
}

const FINE_TUNE_PREFIX = 'ft:'

const FINE_TUNE_SEGMENT_SEPARATOR = ':'

const AZURE_FINE_TUNE_INFIX = '.ft-'

const NON_CHAT_MODEL_IDS = ['babbage-002', 'davinci-002', 'sora']

const NON_CHAT_MODEL_ID_PREFIXES = [
    'text-embedding-',
    'text-moderation-',
    'omni-moderation-',
    'tts-',
    'whisper-',
    'dall-e-',
    'sora-',
    'computer-use-',
    'codex-',
    'gpt-image-',
    'chatgpt-image-',
]

const NON_CHAT_MODEL_ID_FRAGMENTS = [
    'realtime',
    'audio',
    'transcribe',
    'whisper',
    'embed',
    'rerank',
    'moderation',
    'speech',
    'voice',
    'guard',
    'safety',
    'reward',
    'parse',
    'clip',
    'detector',
    'calibration',
    'deplot',
]

const NON_CHAT_MODEL_ID_TOKENS = ['tts', 'asr']

const MODEL_ID_TOKEN_SEPARATOR = /[-_.:/]/
