import api from "../api/axios";
import { normalizeBlobError } from "../utilits/apiError";

// ================= CREATE CONTACT =================
export const createContactApi = async (data) => {
  const response = await api.post("/contacts/create", data);
  return response.data;
};

// ================= GET ALL CONTACTS =================
// params supports: search, sortBy, sortOrder, page, limit,
// companyCategory, reference — same query params
// contactService.getAllContacts (backend) reads.
export const getAllContactsApi = async (params) => {
  const response = await api.get("/contacts/get-all-contacts", {
    params,
    // reference: ["a","b"] -> reference=a&reference=b
    paramsSerializer: { indexes: null },
  });

  return response.data;
};

// ================= EXPORT CONTACTS =================
// params supports: search, sortBy, sortOrder, companyCategory,
// reference, area (reference / area can be arrays) — same filter/sort params as getAllContactsApi (minus
// page/limit, since every matching contact is exported). Must stay in
// sync with the backend's GET /contacts/export route.
export const exportContactsApi = async (params) => {
  try {
    const response = await api.get("/contacts/export", {
      params,
      paramsSerializer: { indexes: null },
      responseType: "blob",
    });

    return response;
  } catch (error) {
    // With responseType "blob" the server's JSON error arrives as a Blob —
    // unwrap it so the real message reaches the thunk (same approach as
    // entryReportService.js).
    throw await normalizeBlobError(error);
  }
};

// ================= GET CONTACT BY ID =================
export const getContactByIdApi = async (id) => {
  const response = await api.get(`/contacts/${id}`);
  return response.data;
};

// ================= UPDATE CONTACT =================
export const updateContactApi = async (id, data) => {
  const response = await api.put(`/contacts/${id}/update`, data);
  return response.data;
};

// ================= DELETE CONTACT =================
export const deleteContactApi = async (id) => {
  const response = await api.delete(`/contacts/${id}/delete`);
  return response.data;
};

// ================= GET UNIQUE REFERENCES =================
// params supports: search (optional). Must stay in sync with the
// backend's GET /contacts/unique-references route.
export const getUniqueReferencesApi = async (params) => {
  const response = await api.get("/contacts/unique-references", {
    params,
  });

  return response.data;
};

// ================= GET UNIQUE AREAS =================
// Powers the Guest List "All Areas" multi-select filter. Must stay in sync
// with the backend's GET /contacts/unique-areas route.
export const getUniqueAreasApi = async () => {
  const response = await api.get("/contacts/unique-areas");
  return response.data;
};

// ================= GET REFERENCE SUMMARY (GROUPED) =================
// Powers the "Reference Summary" section shown below the Contact List
// table — every unique reference (case-insensitive, trimmed) grouped
// with the full list of contact names that hold it. Must stay in sync
// with the backend's GET /contacts/reference-summary route (see
// services/contact.service.js's getReferenceSummary on the backend).
// The endpoint returns the full grouped list in one response — no
// search/pagination params, since the backend route doesn't support any.
export const getReferenceSummaryApi = async () => {
  const response = await api.get("/contacts/reference-summary");
  return response.data;
};

// ================= BULK APPROVAL STATUS =================
// body: { ids: string[], status: "pending" | "approved" | "rejected" }
// Used for a single row action and for checkbox multi-select alike.
export const bulkUpdateContactStatusApi = async (data) => {
  const response = await api.put("/contacts/bulk-status", data);
  return response.data;
};

// ================= SEND PASS (WHATSAPP) =================
// body: { ids: string[], eventId, ticketTypeId }
//
// Sent in small chunks: every pass creates a booking + QR + WhatsApp message
// (a few seconds each), so one huge request would hit the browser / server
// timeout while the server keeps going. Results of all chunks are merged
// into ONE response of the same shape, so callers do not change. A chunk that
// fails (network / timeout) is reported as failed for its guests; a guest who
// already got a pass is never sent a second one (the server checks that).
const SEND_PASS_CHUNK = 10;

export const sendContactPassApi = async (data) => {
  const ids = Array.isArray(data?.ids) ? data.ids : [];
  const results = [];

  for (let i = 0; i < ids.length; i += SEND_PASS_CHUNK) {
    const chunk = ids.slice(i, i + SEND_PASS_CHUNK);
    try {
      const response = await api.post(
        "/contacts/send-pass",
        { ...data, ids: chunk },
        { timeout: 180000 }
      );
      results.push(...(response.data?.data?.results || []));
    } catch (error) {
      // A request-level error with a message from the server (for example
      // "Please select an event.") applies to every chunk: stop right away.
      if (error?.response?.status && error.response.status < 500 && i === 0) throw error;
      const message =
        error?.response?.data?.message ||
        "No answer from the server - check Pass sent status before sending again.";
      chunk.forEach((id) => results.push({ id, name: "-", status: "failed", message }));
    }
  }

  const sent = results.filter((r) => r.status === "sent").length;
  const failed = results.length - sent;

  return {
    success: true,
    message:
      failed === 0
        ? `Pass sent to ${sent} contact${sent === 1 ? "" : "s"}.`
        : `Pass sent to ${sent}, failed for ${failed}.`,
    data: { sent, failed, results },
  };
};

// Cancels the pass of approved crew: QR stops working, crew moves to
// Rejected / Pass Cancelled and gets a WhatsApp message.
export const cancelCrewPassApi = async (data) => (await api.post("/crew/cancel-pass", data)).data;

// { ids, status: "approved" | "rejected" | "pending" }. Approving crew whose
// pass was cancelled brings the SAME pass back and sends it again.
export const bulkUpdateCrewStatusApi = async (data) => (await api.put("/crew/bulk-status", data)).data;

export const resendCrewPassApi = async (ids) => (await api.post("/crew/resend-pass", { ids })).data;