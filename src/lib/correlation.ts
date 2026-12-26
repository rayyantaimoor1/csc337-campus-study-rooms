export const CORRELATION_HEADER = 'x-correlation-id';

const VALID_ID = /^[\w.-]{1,100}$/;

/** Reuses the caller's id when it is safe to log, otherwise creates one. */
export const resolveCorrelationId = (incoming: string | null) =>
  incoming && VALID_ID.test(incoming) ? incoming : crypto.randomUUID();
