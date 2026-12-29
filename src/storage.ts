import { File, Paths } from 'expo-file-system';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** One small file per key, read and written at once so that nothing is lost on closing. */
const files: StateStorage = {
  getItem: (key) => {
    const file = fileFor(key);
    return file.exists ? file.textSync() : null;
  },
  setItem: (key, value) => {
    // Write beside the real file and swap, so that a crash cannot leave half a file.
    const next = new File(Paths.document, `${key}.next.json`);
    next.writeSync(value);
    next.moveSync(fileFor(key), { overwrite: true });
  },
  removeItem: (key) => {
    const file = fileFor(key);
    if (file.exists) file.delete();
  },
};

const fileFor = (key: string) => new File(Paths.document, `${key}.json`);

/** Keeps a store on the device. Anything unreadable is ignored and the store starts afresh. */
export const onDevice = <State>() => createJSONStorage<State>(() => files);
