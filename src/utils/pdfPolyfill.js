import React from 'react';
import * as ReactDOM from 'react-dom';

/**
 * Polyfill React DOM Secret Internals for @react-pdf/renderer & react-reconciler.
 * Fixes Vite CJS/ESM interop issue where ba.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED is undefined.
 */
if (typeof window !== 'undefined') {
  window.global = window;

  const reactSecret = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED || {};
  const domSecret = ReactDOM.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED || (ReactDOM.default && ReactDOM.default.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) || {};

  const dispatcher = reactSecret.ReactCurrentDispatcher || domSecret.ReactCurrentDispatcher || { current: null };
  const batchConfig = reactSecret.ReactCurrentBatchConfig || domSecret.ReactCurrentBatchConfig || { suspense: null };

  const secretObj = {
    ReactCurrentDispatcher: dispatcher,
    ReactCurrentBatchConfig: batchConfig,
    Events: []
  };

  if (!React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) {
    React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = secretObj;
  }

  if (!ReactDOM.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) {
    ReactDOM.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = secretObj;
  }

  if (ReactDOM.default && !ReactDOM.default.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED) {
    ReactDOM.default.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = secretObj;
  }
}
