// src/services/firestoreService.js
// All Firestore read/write logic for Sprints 1-3 lives here so screens stay simple.

import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";

/* ---------------------------------------------------------
   USERS (Task 1)
--------------------------------------------------------- */
export async function getUsersByDepartment(department) {
  const q = query(collection(db, "users"), where("department", "==", department));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ---------------------------------------------------------
   ROSTERS (Task 2, 4, 5, 7)
   rosters/{rosterId}: { department, month, year, status, createdBy, createdByName }
   status: draft -> submitted -> approved | rejected
--------------------------------------------------------- */
export async function createRosterDraft({ department, month, year, createdBy, createdByName }) {
  const ref = await addDoc(collection(db, "rosters"), {
    department,
    month,
    year,
    status: "draft",
    createdBy,
    createdByName,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function submitRoster(rosterId) {
  await updateDoc(doc(db, "rosters", rosterId), {
    status: "submitted",
    submittedAt: new Date().toISOString(),
  });
}

export async function decideRoster(rosterId, approve, decidedByName) {
  await updateDoc(doc(db, "rosters", rosterId), {
    status: approve ? "approved" : "rejected",
    decidedAt: new Date().toISOString(),
    decidedByName,
  });
}

export async function getRostersByDepartment(department) {
  const q = query(collection(db, "rosters"), where("department", "==", department));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getRostersByStatus(department, status) {
  const q = query(
    collection(db, "rosters"),
    where("department", "==", department),
    where("status", "==", status)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getRoster(rosterId) {
  const snap = await getDoc(doc(db, "rosters", rosterId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/* ---------------------------------------------------------
   SHIFTS (Task 4, 6, 7, 9, 10)
   shifts/{shiftId}: {
     rosterId, department, date (YYYY-MM-DD), shiftType,
     employeeId, employeeName, status: 'scheduled'
   }
--------------------------------------------------------- */
export async function addShift({ rosterId, department, date, shiftType, employeeId, employeeName }) {
  const ref = await addDoc(collection(db, "shifts"), {
    rosterId,
    department,
    date,
    shiftType,
    employeeId,
    employeeName,
    status: "scheduled",
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function deleteShift(shiftId) {
  await deleteDoc(doc(db, "shifts", shiftId));
}

export async function getShiftsByRoster(rosterId) {
  const q = query(collection(db, "shifts"), where("rosterId", "==", rosterId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Employee dashboard: only shifts belonging to rosters that are approved (Task 6)
export async function getApprovedShiftsForEmployee(employeeId) {
  const rosterQ = query(
    collection(db, "rosters"),
    where("status", "==", "approved")
  );
  const rosterSnap = await getDocs(rosterQ);
  const approvedRosterIds = rosterSnap.docs.map((d) => d.id);
  if (approvedRosterIds.length === 0) return [];

  const shiftQ = query(collection(db, "shifts"), where("employeeId", "==", employeeId));
  const shiftSnap = await getDocs(shiftQ);
  return shiftSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((s) => approvedRosterIds.includes(s.rosterId))
    .sort((a, b) => (a.date > b.date ? 1 : -1));
}

// Department-wide grid view (Task 7) - all shifts for a department, any status roster
export async function getShiftsByDepartment(department) {
  const q = query(collection(db, "shifts"), where("department", "==", department));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ---------------------------------------------------------
   SHIFT EXCHANGE REQUESTS (Task 8, 9, 10)
   exchangeRequests/{id}: {
     department, requesterId, requesterName, requesterShiftId, requesterShiftDate,
     targetId, targetName, targetShiftId, targetShiftDate,
     status: 'pending_l1' -> 'pending_l2' -> 'approved' | 'rejected_l1' | 'rejected_l2'
     l1By, l2By
   }
--------------------------------------------------------- */
export async function createExchangeRequest(payload) {
  const ref = await addDoc(collection(db, "exchangeRequests"), {
    ...payload,
    status: "pending_l1",
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function getExchangeRequestsForEmployee(employeeId) {
  const q = query(collection(db, "exchangeRequests"), where("requesterId", "==", employeeId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getExchangeRequestsByStatus(department, status) {
  const q = query(
    collection(db, "exchangeRequests"),
    where("department", "==", department),
    where("status", "==", status)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Team Leader L1 approval/rejection
export async function decideExchangeL1(requestId, approve, decidedByName) {
  await updateDoc(doc(db, "exchangeRequests", requestId), {
    status: approve ? "pending_l2" : "rejected_l1",
    l1By: decidedByName,
    l1DecidedAt: new Date().toISOString(),
  });
}

// Dept Head L2 approval/rejection -> on approval, swap the two shifts' employees
export async function decideExchangeL2(request, approve, decidedByName) {
  if (approve) {
    // Swap employee assignments on the two shift documents
    const shiftARef = doc(db, "shifts", request.requesterShiftId);
    const shiftBRef = doc(db, "shifts", request.targetShiftId);

    await updateDoc(shiftARef, {
      employeeId: request.targetId,
      employeeName: request.targetName,
    });
    await updateDoc(shiftBRef, {
      employeeId: request.requesterId,
      employeeName: request.requesterName,
    });
  }

  await updateDoc(doc(db, "exchangeRequests", request.id), {
    status: approve ? "approved" : "rejected_l2",
    l2By: decidedByName,
    l2DecidedAt: new Date().toISOString(),
  });
}
