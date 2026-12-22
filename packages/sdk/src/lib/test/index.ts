import { TriggerStrategy } from '@civitas/connector-types';
import { ActionContext, SetScheduleRequest, TriggerHookContext } from '../context';
import { InputPropertyMap, StaticPropsValue } from '../property';

/** Contexte d'action de test : kv vide, fichiers factices, aucune capacité d'hôte réelle. */
export function createMockActionContext<
  Props extends InputPropertyMap
>(params: {
  propsValue: StaticPropsValue<Props>;
  auth?: unknown;
}): ActionContext<undefined, Props> {
  return {
    auth: params.auth,
    propsValue: params.propsValue,
    store: {
      put: async <T>(_key: string, value: T) => value,
      get: async () => null,
      delete: async () => {
        return;
      },
    },
    server: {
      publicUrl: 'http://localhost:4100',
    },
    files: {
      write: async () => 'test-file-url',
      upload: async () => ({ id: 'test-file-id', url: 'test-file-url' }),
    },
    requestId: 'test-request-id',
    log: { info: () => undefined, warn: () => undefined, error: () => undefined },
  } as unknown as ActionContext<undefined, Props>;
}

export function createMockPollingTriggerContext<
  Props extends InputPropertyMap
>(params: {
  propsValue: StaticPropsValue<Props>;
  onSetSchedule?: (schedule: SetScheduleRequest) => void;
}): TriggerHookContext<undefined, Props, TriggerStrategy.POLLING> {
  return {
    ...createMockActionContext({ propsValue: params.propsValue }),
    subscriptionId: 'test-subscription',
    setSchedule: (schedule: SetScheduleRequest) => {
      params.onSetSchedule?.(schedule);
    },
  } as unknown as TriggerHookContext<undefined, Props, TriggerStrategy.POLLING>;
}
