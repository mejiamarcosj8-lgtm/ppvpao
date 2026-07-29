import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import * as fs from "fs";

const config = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));
const firebaseApp = initializeApp(config);
const firestoreDb = getFirestore(firebaseApp, config.firestoreDatabaseId || "(default)");

async function main() {
  console.log("Checking Firestore 'users' data...");
  try {
    const metaDocRef = doc(firestoreDb, "liceo_data", "users_meta");
    const metaSnap = await getDoc(metaDocRef);
    if (metaSnap.exists()) {
      console.log("Found users_meta:", JSON.stringify(metaSnap.data()));
    } else {
      console.log("No users_meta exists.");
    }

    const docRef = doc(firestoreDb, "liceo_data", "users");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const usersList = data?.value || [];
      console.log(`Found standard 'users' document. Length: ${usersList.length}`);
    } else {
      console.log("Standard 'users' document does not exist.");
    }
  } catch (error) {
    console.error("Error fetching Firestore users:", error);
  }
}

main();
