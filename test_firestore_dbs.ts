import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import * as fs from "fs";
import * as path from "path";

const configPath = path.join(process.cwd(), "firebase-applet-config.json");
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

async function testDb(dbId: string) {
  console.log(`\nTesting database ID: "${dbId}"...`);
  try {
    const firestoreDb = getFirestore(firebaseApp, dbId);
    const metaDocRef = doc(firestoreDb, "liceo_data", "users_meta");
    const metaSnap = await getDoc(metaDocRef);
    if (metaSnap.exists()) {
      console.log(`Success on "${dbId}"! users_meta exists:`, JSON.stringify(metaSnap.data()));
    } else {
      console.log(`Success on "${dbId}"! users_meta does not exist (but no permission error).`);
    }
    
    const usersDocRef = doc(firestoreDb, "liceo_data", "users");
    const usersSnap = await getDoc(usersDocRef);
    if (usersSnap.exists()) {
      const uData = usersSnap.data();
      const count = uData?.value ? uData.value.length : 0;
      console.log(`Success on "${dbId}"! users exists with count: ${count}`);
    } else {
      console.log(`Success on "${dbId}"! users document does not exist.`);
    }
  } catch (error: any) {
    console.error(`Error on "${dbId}":`, error.message || error);
  }
}

async function main() {
  await testDb(configData.firestoreDatabaseId || "ai-studio-politcnicoprofvc-ac74bbd8-f7e9-4f92-b74e-24e711592515");
  await testDb("(default)");
}

main();
