import logger from "./logger.js";

const fireAndForget = (task, context = {}) => {
  Promise.resolve()
    .then(task)
    .catch((error) => {
      logger.error("Background task failed", {
        ...context,
        error: error?.response?.data || error?.message || String(error),
      });
    });
};

export default fireAndForget;
