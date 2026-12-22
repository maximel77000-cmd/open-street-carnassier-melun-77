
"use strict";

const OFFLINE_DB_NAME = "osc-melun-offline";
const OFFLINE_DB_VERSION = 2;

const OFFLINE_STORE = "pending-catches";
const IDENTITY_STORE = "settings";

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

      if (!db.objectStoreNames.contains(IDENTITY_STORE)) {
        db.createObjectStore(IDENTITY_STORE, {
          keyPath: "key"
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
      const result = request.result;
      db.close();
      resolve(result);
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

/* IDENTITÉ DU PARTICIPANT */

async function saveOfflineIdentity(identity) {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      IDENTITY_STORE,
      "readwrite"
    );

    transaction.objectStore(IDENTITY_STORE).put({
      key: "identity",
      userId: identity.userId,
      competitionId: identity.competitionId
    });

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

async function getOfflineIdentity() {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      IDENTITY_STORE,
      "readonly"
    );

    const request = transaction
      .objectStore(IDENTITY_STORE)
      .get("identity");

    request.onsuccess = () => {
      const result = request.result || null;
      db.close();

      if (result) {
        resolve({
          userId: result.userId,
          competitionId: result.competitionId
        });
      } else {
        resolve(null);
      }
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

/* DERNIÈRE POSITION GPS */

async function saveOfflineGPS(position) {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      IDENTITY_STORE,
      "readwrite"
    );

    transaction.objectStore(IDENTITY_STORE).put({
      key: "last-gps",
      latitude: position.latitude,
      longitude: position.longitude,
      savedAt: Date.now()
    });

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

async function getOfflineGPS() {
  const db = await openOfflineDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(
      IDENTITY_STORE,
      "readonly"
    );

    const request = transaction
      .objectStore(IDENTITY_STORE)
      .get("last-gps");

    request.onsuccess = () => {
      const result = request.result || null;
      db.close();
      resolve(result);
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}
