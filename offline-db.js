"use strict";

const OFFLINE_DB_NAME = "osc-melun-offline";
const OFFLINE_DB_VERSION = 1;
const OFFLINE_STORE = "pending-catches";

function openOfflineDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(
      OFFLINE_DB_NAME,
      OFFLINE_DB_VERSION
    );

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
        db.createObjectStore(OFFLINE_STORE, {
          keyPath: "local_id"
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveOfflineCatch(catchData) {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      OFFLINE_STORE,
      "readwrite"
    );

    transaction.objectStore(OFFLINE_STORE).put(catchData);

    transaction.oncomplete = () => {
      db.close();
      resolve(true);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function getOfflineCatches() {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      OFFLINE_STORE,
      "readonly"
    );

    const request = transaction
      .objectStore(OFFLINE_STORE)
      .getAll();

    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function deleteOfflineCatch(localId) {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      OFFLINE_STORE,
      "readwrite"
    );

    transaction.objectStore(OFFLINE_STORE).delete(localId);

    transaction.oncomplete = () => {
      db.close();
      resolve(true);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}
