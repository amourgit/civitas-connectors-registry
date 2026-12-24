
    import { createConnector, ConnectorAuth } from "@civitas/connector-sdk";
import { billplzAuth } from "./lib/common/auth";
import { createBill } from "./lib/actions/create-bill";
import { getBill } from "./lib/actions/get-bill";
import { getCollectionsTrigger } from "./lib/triggers/get-collections.trigger";

    export const billplz = createConnector({
      displayName: "Billplz",
      description: "Create and manage bills and collections with Billplz API",
      auth: billplzAuth,
      logoUrl: "asset:logos/billplz.png",
      authors: [],
      actions: [createBill, getBill],
      triggers: [getCollectionsTrigger],
    });
    