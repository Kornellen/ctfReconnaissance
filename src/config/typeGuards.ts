export const isError = (error: unknown): error is Error => {
  return error instanceof Error;
};

export const isUsingResultFiles = () => {
  let isUsingResultFile = true;

  if (!process.env.IS_USING_RESULT_FILES) {
    isUsingResultFile = false;
    throw new Error(
      ".env file is misconfigured! IS_USING_RESULT_FILES value is not found"
    );
  }

  if (!process.env.RESULT_FILE_PATH) {
    isUsingResultFile = false;
    throw new Error(
      ".env file is misconfigured! RESULT_FILE_PATH value is not found"
    );
  }

  isUsingResultFile = !process.env.IS_USING_RESULT_FILES;

  return isUsingResultFile;
};
