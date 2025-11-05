export const API_VERSIONS = {
  V1: '1',
} as const;

export type ApiVersion = typeof API_VERSIONS[keyof typeof API_VERSIONS];

export const DEFAULT_API_VERSION: ApiVersion = API_VERSIONS.V1;

export const SUPPORTED_API_VERSIONS = Object.values(API_VERSIONS) as ApiVersion[];

export const API_VERSION_PREFIX = '/api/v';

export const API_CONFIG = {
  basePath: '/api',
  defaultVersion: DEFAULT_API_VERSION,
  supportedVersions: SUPPORTED_API_VERSIONS,
  prefix: API_VERSION_PREFIX,
} as const;