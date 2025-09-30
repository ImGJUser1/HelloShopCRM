import PouchDB from 'pouchdb';
import { useMemo } from 'react';

export const usePouchDB = (dbName) => {
  return useMemo(() => new PouchDB(dbName), [dbName]);
};