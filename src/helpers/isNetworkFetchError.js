/** Detect browser network/fetch failures (Chrome + Safari wording). */
export const isNetworkFetchError = (error) => {
  const message = String(error?.message || error || "").toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("load failed") ||
    message.includes("networkerror") ||
    message.includes("network request failed") ||
    error?.name === "TypeError"
  );
};
