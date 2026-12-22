import { createAction, Property } from "@civitas/connector-sdk";
import { housecallProAuth, makeHousecallProRequest } from "../common";
import { HttpMethod } from "@civitas/connector-common";

export const removeJobTag = createAction({
  auth: housecallProAuth,
  name: "remove_job_tag",
  classification: 'WRITE',
  displayName: "Remove job tag",
  description: "Remove a tag from a job",
  audience: 'both',
  usageHints: {
    description: "Detach a tag (by tag ID) from a Housecall Pro job. Effectively idempotent since removing a tag that is not present leaves the job's tag set unchanged. To attach a tag use Add job tag.",
    idempotent: true,
  },
  props: {
    job_id: Property.ShortText({
      displayName: "Job ID",
      description: "The ID of the job",
      required: true,
    }),
    tag_id: Property.ShortText({
      displayName: "Tag ID",
      description: "The ID of the tag to remove",
      required: true,
    }),
  },
  async run({ auth, propsValue }) {
    const response = await makeHousecallProRequest(
      auth,
      `/jobs/${propsValue['job_id']}/tags/${propsValue['tag_id']}`,
      HttpMethod.DELETE
    );

    return response.body;
  },
});
