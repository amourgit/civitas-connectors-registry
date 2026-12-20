import { createPiece } from "@civitas/connector-sdk";
import { createCustomApiCallAction } from '@civitas/connector-common';
import { PieceCategory } from '@civitas/connector-sdk';

import { getYoutubeDetails } from './lib/actions/get-youtube-details';
import { getYoutubeTranscript } from './lib/actions/get-youtube-transcript';
import { getYoutubeSummary } from './lib/actions/get-youtube-summary';
import { getYoutubeComments } from "./lib/actions/get-youtube-comment";
import { socialkitAuth } from './lib/auth';
import { socialkitCommon } from './lib/common';

export const socialkit = createPiece({
  displayName: "Socialkit",
  auth: socialkitAuth,
  minimumSupportedRelease: '0.88.2',
  logoUrl: "https://cdn.activepieces.com/pieces/socialkit.png",
  authors: ['david-oluwaseun420', 'Talaljaber'],
  categories: [PieceCategory.CONTENT_AND_FILES],
  actions: [
    getYoutubeDetails,
    getYoutubeTranscript,
    getYoutubeSummary,
    getYoutubeComments,
    createCustomApiCallAction({
      auth: socialkitAuth,
      baseUrl: () => socialkitCommon.baseUrl,
      authMapping: async (auth) => {
        return {
          'x-access-key': auth.secret_text
        };
      },
    })
  ],
  triggers: [
  ],
});
