
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";

import { db } from "../lib/firebase";

// Get user's task collection
const getTaskCollection = (userId) => {
  return collection(db, "users", userId, "tasks");
};

// 1. ADD TASK
export const addTask = async (userId, taskData) => {
  return await addDoc(getTaskCollection(userId), {
    ...taskData,
    done: false,
    createdAt: serverTimestamp()
  });
};

// 2. FETCH TASKS IN REAL TIME
export const subscribeToTasks = (userId, callback, onError) => {
  return onSnapshot(
    getTaskCollection(userId),
    (snapshot) => {
      const tasks = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
      }));

      callback(tasks);
    },
    onError
  );
};

// 3. UPDATE TASK
export const updateTask = async (userId, taskId, taskData) => {
  const taskRef = doc(db, "users", userId, "tasks", taskId);

  return await updateDoc(taskRef, {
    ...taskData,
    updatedAt: serverTimestamp()
  });
};

// 4. DELETE TASK
export const deleteTask = async (userId, taskId) => {
  const taskRef = doc(db, "users", userId, "tasks", taskId);

  return await deleteDoc(taskRef);
};

// 5. TOGGLE TASK STATUS
export const toggleTaskStatus = async (
  userId,
  taskId,
  currentStatus
) => {
  const taskRef = doc(db, "users", userId, "tasks", taskId);

  return await updateDoc(taskRef, {
    done: !currentStatus,
    updatedAt: serverTimestamp()
  });
};
