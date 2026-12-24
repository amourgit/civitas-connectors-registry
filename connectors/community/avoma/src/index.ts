
import { createConnector } from "@civitas/connector-sdk";
import { newNote } from "./lib/triggers/new-note";
import { createCall } from "./lib/actions/create-call";
import { getMeetingTranscription } from "./lib/actions/get-meeting-transcription";
import { getMeetingRecording } from "./lib/actions/get-meeting-recording";
import { newMeetingScheduled } from "./lib/triggers/new-meeting-scheduled";
import { meetingRescheduled } from "./lib/triggers/meeting-rescheduled";
import { meetingCancelled } from "./lib/triggers/meeting-cancelled";
import { avomaCommon } from "./lib/common";

    export const avoma = createConnector({
  requires: ['public-url'],
      displayName: 'Avoma',
      description:
        'Avoma is an AI Meeting Assistant that automatically records, transcribes, and summarizes your meetings.',
      auth: avomaCommon.avomaAuth,
      logoUrl: 'asset:logos/avoma.png',
      authors: [],
      actions: [createCall, getMeetingRecording, getMeetingTranscription],
      triggers: [newNote, newMeetingScheduled, meetingRescheduled, meetingCancelled]
    });
    