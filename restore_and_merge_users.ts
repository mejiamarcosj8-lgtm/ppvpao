import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import * as fs from "fs";
import * as path from "path";

const configPath = path.join(process.cwd(), "firebase-applet-config.json");
const dbPath = path.join(process.cwd(), "database_store.json");

if (!fs.existsSync(configPath)) {
  console.error("Firebase config file not found.");
  process.exit(1);
}

const configData = JSON.parse(fs.readFileSync(configPath, "utf-8"));
const firebaseApp = initializeApp({
  apiKey: configData.apiKey,
  authDomain: configData.authDomain,
  projectId: configData.projectId,
  storageBucket: configData.storageBucket,
  messagingSenderId: configData.messagingSenderId,
  appId: configData.appId
});

let dbId = configData.firestoreDatabaseId || "(default)";
let firestoreDb = getFirestore(firebaseApp, dbId);

async function loadUsersFromFirestore(): Promise<any[] | null> {
  try {
    // Check users_meta
    let metaDocRef = doc(firestoreDb, "liceo_data", "users_meta");
    let metaSnap;
    try {
      metaSnap = await getDoc(metaDocRef);
    } catch (err: any) {
      const msg = String(err.message || err).toLowerCase();
      if ((msg.includes("permission") || msg.includes("insufficient") || msg.includes("denied")) && dbId !== "(default)") {
        console.warn(`[Migration] Permission denied on custom database '${dbId}'. Self-healing: Falling back to '(default)' database...`);
        dbId = "(default)";
        firestoreDb = getFirestore(firebaseApp, "(default)");
        metaDocRef = doc(firestoreDb, "liceo_data", "users_meta");
        metaSnap = await getDoc(metaDocRef);
      } else {
        throw err;
      }
    }

    if (metaSnap.exists()) {
      const metaData = metaSnap.data();
      if (metaData && metaData.value && metaData.value.isChunked) {
        const chunksCount = metaData.value.chunksCount || 0;
        console.log(`[Firestore] Chunked metadata found. Loading ${chunksCount} chunks...`);
        const mergedList: any[] = [];
        for (let i = 0; i < chunksCount; i++) {
          const chunkDocRef = doc(firestoreDb, "liceo_data", `users_chunk_${i}`);
          const chunkSnap = await getDoc(chunkDocRef);
          if (chunkSnap.exists()) {
            const chunkData = chunkSnap.data();
            if (chunkData && Array.isArray(chunkData.value)) {
              mergedList.push(...chunkData.value);
            }
          }
        }
        return mergedList;
      }
    }

    // Try standard document
    const docRef = doc(firestoreDb, "liceo_data", "users");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const cloudData = docSnap.data();
      if (cloudData && Array.isArray(cloudData.value)) {
        return cloudData.value;
      }
    }
    return []; // Return empty instead of null to allow starting clean if document doesn't exist
  } catch (error: any) {
    console.error("Error fetching from Firestore:", error.message || error);
    return null;
  }
}

async function run() {
  console.log("Starting restore and merge of Firestore users to database_store.json...");
  
  if (!fs.existsSync(dbPath)) {
    console.error("database_store.json not found!");
    process.exit(1);
  }

  const localDb = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  if (!localDb.users) {
    localDb.users = [];
  }

  console.log(`Local users count before merge: ${localDb.users.length}`);

  const cloudUsers = await loadUsersFromFirestore();
  if (!cloudUsers) {
    console.error("Could not load users from Firestore. Please verify permissions or quota.");
    process.exit(1);
  }

  console.log(`Successfully fetched ${cloudUsers.length} users from Firestore.`);

  // Create a map of existing local users by ID
  const localUsersMap = new Map<string, any>();
  for (const u of localDb.users) {
    if (u && u.id) {
      localUsersMap.set(u.id, u);
    }
  }

  let addedCount = 0;
  let updatedCount = 0;

  // Merge cloud users into local db
  for (const u of cloudUsers) {
    if (!u || !u.id) continue;
    if (localUsersMap.has(u.id)) {
      // Overwrite with Cloud data to keep consistency
      localUsersMap.set(u.id, u);
      updatedCount++;
    } else {
      localUsersMap.set(u.id, u);
      addedCount++;
    }
  }

  localDb.users = Array.from(localUsersMap.values());
  
  // Write the updated database back
  fs.writeFileSync(dbPath, JSON.stringify(localDb, null, 2), "utf-8");
  console.log(`Merge complete!`);
  console.log(`Added users: ${addedCount}`);
  console.log(`Updated users: ${updatedCount}`);
  console.log(`Total users in database_store.json now: ${localDb.users.length}`);
}

run();
