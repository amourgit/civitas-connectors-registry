import { createAction, Property } from "@civitas/connector-sdk";
import { housecallProAuth, makeHousecallProRequest } from "../common";
import { HttpMethod } from "@civitas/connector-common";

export const deleteJobNote = createAction({
  auth: housecallProAuth,
  name: "delete_job_note",
  classification: 'DESTRUCTIVE',
  displayName: "Delete job note",
  description: "Delete a specific job note",
  audience: 'both',
  usageHints: { description: "Delete a single note from a Housecall Pro job, identified by job ID and note ID. Idempotent: deleting an already-removed note has no further effect.", idempotent: true },
  props: {
    job_id: Property.ShortText({
      displayName: "Job ID",
      description: "The ID of the job",
      required: true,
    }),
    note_id: Property.ShortText({
      displayName: "Note ID",
      description: "The ID of the note to delete",
      required: true,
    }),
  },
  async run({ auth, propsValue }) {
    const response = await makeHousecallProRequest(
      auth,
      `/jobs/${propsValue['job_id']}/notes/${propsValue['note_id']}`,
      HttpMethod.DELETE
    );

    return response.body;
  },
});
