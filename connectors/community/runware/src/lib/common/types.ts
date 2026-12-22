import { CredentialValueForAuthProperty } from '@civitas/connector-sdk';
import {
    IRemoveImageBackground,
    IRequestImage,
    IRequestVideo,
} from '@runware/sdk-js';
import { runwareAuth } from '.';

export interface AuthorizationParams {
  apiKey: CredentialValueForAuthProperty<typeof runwareAuth>;
}

export interface GenerateImagesParams
  extends AuthorizationParams,
    IRequestImage {}

export interface GenerateVideoFromTextParams
  extends AuthorizationParams,
    IRequestVideo {}

export interface ImageBackgroundRemovalParams
  extends AuthorizationParams,
    IRemoveImageBackground {}
