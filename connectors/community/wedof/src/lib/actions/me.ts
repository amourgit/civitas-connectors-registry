import { wedofAuth } from '../auth';
import {createAction} from '@civitas/connector-sdk';
import {HttpMethod, httpClient} from '@civitas/connector-common';
import {wedofCommon} from '../common/wedof';

export const me = createAction({
    auth: wedofAuth,
    name: 'me',
    classification: 'READ',
    displayName: "Récupérer mes informations",
    description: "Récupère le profil de l'utilisateur propriétaire de la clé API.",
    audience: 'both',
    aiMetadata: {
      description:
        "Retrieve the profile and account details of the currently authenticated Wedof user (the owner of the API key). Takes no input; useful for confirming which account/connection is active or reading the user's identity. Read-only and idempotent.",
      idempotent: true,
    },
    props: {},
    async run(context) {
        return (
            await httpClient.sendRequest({
                method: HttpMethod.GET,
                url:
                    wedofCommon.baseUrl + '/users/me',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Api-Key': context.auth.secret_text,
                },
            })
        ).body;
    },
});
