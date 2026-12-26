/** Lets async code wait for something that happens later in an effect or event. */
export const createSignal = () => {
  let waiting: Array<() => void> = [];
  return {
    wait: () => new Promise<void>((resolve) => waiting.push(resolve)),
    fire: () => {
      const resolvers = waiting;
      waiting = [];
      resolvers.forEach((resolve) => resolve());
    },
  };
};
