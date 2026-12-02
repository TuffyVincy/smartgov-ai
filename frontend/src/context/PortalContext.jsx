import { useEffect, useState } from 'react';
import { apiRequest } from '../services/apiClient';
import { useAuth } from './authConfig';
import {
  INITIAL_ACTIVITY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_APPLICATIONS,
  INITIAL_APPOINTMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHEMES,
  INITIAL_SERVICES,
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_VAULT_DOCUMENTS,
  PORTAL_STORAGE_KEY,
  PortalContext,
} from './portalConfig';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        applications: parsed.applications || INITIAL_APPLICATIONS,
        vaultDocuments: parsed.vaultDocuments || INITIAL_VAULT_DOCUMENTS,
        appointments: parsed.appointments || INITIAL_APPOINTMENTS,
        notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
        activity: parsed.activity || INITIAL_ACTIVITY,
        users: parsed.users || INITIAL_USERS,
        services: parsed.services || INITIAL_SERVICES,
        schemes: parsed.schemes || INITIAL_SCHEMES,
        announcements: parsed.announcements || INITIAL_ANNOUNCEMENTS,
        settings: parsed.settings || INITIAL_SETTINGS,
      };
    }
  } catch {
    // Fallback to initial seed data
  }
  return {
    applications: INITIAL_APPLICATIONS,
    vaultDocuments: INITIAL_VAULT_DOCUMENTS,
    appointments: INITIAL_APPOINTMENTS,
    notifications: INITIAL_NOTIFICATIONS,
    activity: INITIAL_ACTIVITY,
    users: INITIAL_USERS,
    services: INITIAL_SERVICES,
    schemes: INITIAL_SCHEMES,
    announcements: INITIAL_ANNOUNCEMENTS,
    settings: INITIAL_SETTINGS,
  };
}

function persistState(state) {
  try {
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Unified Portal state provider synced with SmartGov AI Express REST APIs.
 */
export function PortalProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const { token, user } = useAuth();

  const updateAndSave = (updater) => {
    setState((prev) => {
      const next = updater(prev);
      persistState(next);
      return next;
    });
  };

  // Fetch public catalog (Services, Schemes, Announcements) from backend API
  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest('/services?includeInactive=true'),
      apiRequest('/schemes?includeInactive=true'),
      apiRequest('/announcements'),
    ]).then(([srvRes, schRes, annRes]) => {
      if (!active) return;
      updateAndSave((prev) => ({
        ...prev,
        ...(srvRes.status === 'fulfilled' && srvRes.value?.data?.services
          ? { services: srvRes.value.data.services }
          : {}),
        ...(schRes.status === 'fulfilled' && schRes.value?.data?.schemes
          ? { schemes: schRes.value.data.schemes }
          : {}),
        ...(annRes.status === 'fulfilled' && annRes.value?.data?.announcements
          ? { announcements: annRes.value.data.announcements }
          : {}),
      }));
    });
    return () => {
      active = false;
    };
  }, []);

  // Fetch authenticated role-scoped records when JWT token is available
  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const requests = [
      apiRequest('/applications', { token }),
      apiRequest('/appointments', { token }),
      apiRequest('/notifications', { token }),
      ...(user?.role === 'admin' ? [apiRequest('/users', { token })] : []),
    ];

    Promise.allSettled(requests).then(([appRes, aptRes, notifRes, usersRes]) => {
      if (!active) return;
      updateAndSave((prev) => ({
        ...prev,
        ...(appRes?.status === 'fulfilled' && appRes.value?.data?.applications
          ? { applications: appRes.value.data.applications }
          : {}),
        ...(aptRes?.status === 'fulfilled' && aptRes.value?.data?.appointments
          ? { appointments: aptRes.value.data.appointments }
          : {}),
        ...(notifRes?.status === 'fulfilled' &&
        notifRes.value?.data?.notifications
          ? {
              notifications: notifRes.value.data.notifications.map((n) => ({
                ...n,
                audience: user?.role || 'citizen',
                department: user?.department,
                relatedTo: n.relatedRoute || n.relatedTo || '/',
              })),
            }
          : {}),
        ...(usersRes?.status === 'fulfilled' && usersRes.value?.data?.users
          ? { users: usersRes.value.data.users }
          : {}),
      }));
    });

    return () => {
      active = false;
    };
  }, [token, user?.role, user?.department]);

  /* -------------------- Document Vault -------------------- */
  const uploadVaultDocument = ({ title, category, fileName, size }) => {
    const today = new Date().toISOString().slice(0, 10);
    const newDoc = {
      id: `VAULT-${Date.now()}`,
      title: title.trim(),
      category,
      fileName,
      size,
      status: 'Pending',
      uploadedAt: today,
    };

    updateAndSave((prev) => ({
      ...prev,
      vaultDocuments: [newDoc, ...prev.vaultDocuments],
      activity: [
        {
          id: `ACT-${Date.now()}`,
          title: `Uploaded "${newDoc.title}" (${category}) to Document Vault`,
          timestamp: new Date().toLocaleString(),
        },
        ...prev.activity,
      ],
    }));

    return newDoc;
  };

  const deleteVaultDocument = (docId) => {
    updateAndSave((prev) => ({
      ...prev,
      vaultDocuments: prev.vaultDocuments.filter((d) => d.id !== docId),
    }));
  };

  /* -------------------- Citizen Applications -------------------- */
  const submitApplication = async ({
    service,
    citizen,
    formData,
    uploadedDocs,
  }) => {
    if (token) {
      try {
        const res = await apiRequest('/applications', {
          method: 'POST',
          token,
          body: {
            serviceId: service.id,
            formData,
            documents: uploadedDocs,
          },
        });
        const createdApp = res.data.application;
        updateAndSave((prev) => ({
          ...prev,
          applications: [createdApp, ...prev.applications],
          activity: [
            {
              id: `ACT-${Date.now()}`,
              title: `Submitted ${service.title} (${createdApp.id})`,
              timestamp: new Date().toLocaleString(),
            },
            ...prev.activity,
          ],
        }));
        return createdApp;
      } catch {
        // Fall back locally if API call fails
      }
    }

    const appId = `SGV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toISOString().slice(0, 10);
    const timestamp = new Date().toLocaleString();

    const newDocuments = uploadedDocs.map((doc, idx) => ({
      id: `DOC-${Date.now()}-${idx}`,
      type: doc.type,
      fileName: doc.fileName,
      size: doc.size,
      status: doc.vaultStatus || 'Pending',
      note: '',
      uploadedAt: today,
    }));

    const newApplication = {
      id: appId,
      citizenId: citizen?.id || 'CIT-1001',
      citizenName: citizen?.fullName || 'Citizen User',
      serviceId: service.id,
      serviceTitle: service.title,
      department: service.department,
      submittedDate: today,
      updatedDate: today,
      status: 'Submitted',
      officerRemarks: 'Application received. Pending initial verification desk assignment.',
      formData,
      documents: newDocuments,
      timeline: [
        {
          status: 'Submitted',
          date: timestamp,
          actor: 'Citizen Portal',
          note: `Submitted ${service.title} application with ${newDocuments.length} document(s).`,
        },
      ],
    };

    updateAndSave((prev) => ({
      ...prev,
      applications: [newApplication, ...prev.applications],
      activity: [
        {
          id: `ACT-${Date.now()}`,
          title: `Submitted ${service.title} (${appId})`,
          timestamp,
        },
        ...prev.activity,
      ],
    }));

    return newApplication;
  };

  const reuploadApplicationDocument = async (applicationId, docId, newFile) => {
    if (token) {
      try {
        const res = await apiRequest(
          `/applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(docId)}`,
          {
            method: 'PATCH',
            token,
            body: { fileName: newFile.fileName, size: newFile.size },
          }
        );
        const updatedApp = res.data.application;
        updateAndSave((prev) => ({
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId ? updatedApp : a
          ),
        }));
        return;
      } catch {
        // Fall through to local update
      }
    }

    const today = new Date().toISOString().slice(0, 10);
    const timestamp = new Date().toLocaleString();

    updateAndSave((prev) => ({
      ...prev,
      applications: prev.applications.map((app) => {
        if (app.id !== applicationId) return app;
        return {
          ...app,
          status: 'Under Verification',
          updatedDate: today,
          officerRemarks: 'Revised document uploaded by citizen. Re-verification queued.',
          documents: app.documents.map((doc) =>
            doc.id === docId
              ? {
                  ...doc,
                  fileName: newFile.fileName,
                  size: newFile.size,
                  status: 'Pending',
                  note: 'Re-uploaded by citizen',
                  uploadedAt: today,
                }
              : doc
          ),
          timeline: [
            ...app.timeline,
            {
              status: 'Under Verification',
              date: timestamp,
              actor: 'Citizen Portal',
              note: `Re-uploaded ${newFile.fileName} for verification.`,
            },
          ],
        };
      }),
    }));
  };

  /* -------------------- Officer Review Actions -------------------- */
  const reviewApplicationDocument = async (
    applicationId,
    docId,
    status,
    note = ''
  ) => {
    if (token) {
      try {
        const res = await apiRequest(
          `/applications/${encodeURIComponent(applicationId)}/documents/${encodeURIComponent(docId)}`,
          {
            method: 'PATCH',
            token,
            body: { status, note },
          }
        );
        const updatedApp = res.data.application;
        updateAndSave((prev) => ({
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId ? updatedApp : a
          ),
        }));
        return;
      } catch {
        // Fallback locally
      }
    }

    updateAndSave((prev) => ({
      ...prev,
      applications: prev.applications.map((app) => {
        if (app.id !== applicationId) return app;
        return {
          ...app,
          documents: app.documents.map((doc) =>
            doc.id === docId ? { ...doc, status, note } : doc
          ),
        };
      }),
    }));
  };

  const updateApplicationStatus = async (
    applicationId,
    { status, remarks, actorName = 'Department Officer' }
  ) => {
    if (token) {
      try {
        const res = await apiRequest(
          `/applications/${encodeURIComponent(applicationId)}/status`,
          {
            method: 'PATCH',
            token,
            body: { status, remarks },
          }
        );
        const updatedApp = res.data.application;
        updateAndSave((prev) => ({
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === applicationId ? updatedApp : a
          ),
        }));
        return;
      } catch {
        // Fallback locally
      }
    }

    const today = new Date().toISOString().slice(0, 10);
    const timestamp = new Date().toLocaleString();

    updateAndSave((prev) => ({
      ...prev,
      applications: prev.applications.map((app) => {
        if (app.id !== applicationId) return app;
        return {
          ...app,
          status,
          updatedDate: today,
          officerRemarks: remarks || app.officerRemarks,
          timeline: [
            ...app.timeline,
            {
              status,
              date: timestamp,
              actor: actorName,
              note: remarks || `Application moved to ${status}.`,
            },
          ],
        };
      }),
    }));
  };

  /* -------------------- Appointments & Double-Book Guard -------------------- */
  const getSlotBookedCount = (officeId, date, timeSlot) =>
    state.appointments.filter(
      (apt) =>
        apt.officeId === officeId &&
        apt.date === date &&
        apt.timeSlot === timeSlot &&
        apt.status === 'Booked'
    ).length;

  const hasCitizenConflict = (date, timeSlot) =>
    state.appointments.some(
      (apt) =>
        apt.date === date &&
        apt.timeSlot === timeSlot &&
        apt.status === 'Booked'
    );

  const bookAppointment = async ({
    office,
    date,
    timeSlot,
    purpose,
    applicationId,
    citizenName,
  }) => {
    if (token) {
      try {
        const res = await apiRequest('/appointments', {
          method: 'POST',
          token,
          body: {
            officeId: office.id,
            officeName: office.name,
            department: office.department,
            date,
            timeSlot,
            purpose,
            applicationId,
          },
        });
        const created = res.data.appointment;
        updateAndSave((prev) => ({
          ...prev,
          appointments: [created, ...prev.appointments],
        }));
        return { appointment: created };
      } catch (err) {
        return { error: err.message };
      }
    }

    const capacity = state.settings.slotCapacity || 3;
    if (getSlotBookedCount(office.id, date, timeSlot) >= capacity) {
      return { error: 'Selected time slot is full. Please pick another slot.' };
    }
    if (hasCitizenConflict(date, timeSlot)) {
      return {
        error: `You already have a booked appointment on ${date} at ${timeSlot}.`,
      };
    }

    const newAppt = {
      id: `APT-${Math.floor(500 + Math.random() * 499)}`,
      citizenName: citizenName || 'Citizen User',
      officeId: office.id,
      officeName: office.name,
      department: office.department,
      applicationId: applicationId || null,
      date,
      timeSlot,
      purpose,
      status: 'Booked',
    };

    updateAndSave((prev) => ({
      ...prev,
      appointments: [newAppt, ...prev.appointments],
    }));

    return { appointment: newAppt };
  };

  const cancelAppointment = async (appointmentId) => {
    if (token) {
      try {
        const res = await apiRequest(
          `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
          { method: 'PATCH', token }
        );
        const updated = res.data.appointment;
        updateAndSave((prev) => ({
          ...prev,
          appointments: prev.appointments.map((a) =>
            a.id === appointmentId ? updated : a
          ),
        }));
        return { ok: true };
      } catch (err) {
        return { error: err.message };
      }
    }

    const target = state.appointments.find((a) => a.id === appointmentId);
    if (!target || target.status !== 'Booked') {
      return { error: 'Only upcoming booked appointments can be cancelled.' };
    }

    updateAndSave((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: 'Cancelled' } : apt
      ),
    }));

    return { ok: true };
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    if (token) {
      try {
        const res = await apiRequest(
          `/appointments/${encodeURIComponent(appointmentId)}/status`,
          { method: 'PATCH', token, body: { status } }
        );
        const updated = res.data.appointment;
        updateAndSave((prev) => ({
          ...prev,
          appointments: prev.appointments.map((a) =>
            a.id === appointmentId ? updated : a
          ),
        }));
        return;
      } catch {
        // Fallback locally
      }
    }

    updateAndSave((prev) => ({
      ...prev,
      appointments: prev.appointments.map((apt) =>
        apt.id === appointmentId ? { ...apt, status } : apt
      ),
    }));
  };

  /* -------------------- Notifications -------------------- */
  const markNotificationRead = async (notificationId) => {
    if (token) {
      apiRequest(`/notifications/${encodeURIComponent(notificationId)}/read`, {
        method: 'PATCH',
        token,
      }).catch(() => {});
    }

    updateAndSave((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = async (audience = 'citizen') => {
    if (token) {
      apiRequest('/notifications/read-all', {
        method: 'PATCH',
        token,
      }).catch(() => {});
    }

    updateAndSave((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        (n.audience || 'citizen') === audience ? { ...n, isRead: true } : n
      ),
    }));
  };

  /* -------------------- Admin Management -------------------- */
  const createOfficerAccount = ({ fullName, email, phone, department }) => {
    const newOfficer = {
      id: `OFF-${Math.floor(400 + Math.random() * 599)}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role: 'officer',
      department,
      isActive: true,
    };
    updateAndSave((prev) => ({
      ...prev,
      users: [newOfficer, ...prev.users],
    }));
    return newOfficer;
  };

  const toggleUserActive = (userId) => {
    updateAndSave((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, isActive: !u.isActive } : u
      ),
    }));
  };

  const addService = async (serviceInput) => {
    if (token) {
      try {
        const res = await apiRequest('/services', {
          method: 'POST',
          token,
          body: serviceInput,
        });
        const created = res.data.service;
        updateAndSave((prev) => ({
          ...prev,
          services: [created, ...prev.services],
        }));
        return created;
      } catch {
        // Fallback locally
      }
    }

    const slug = serviceInput.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const newService = {
      id: `${slug}-${Date.now().toString().slice(-3)}`,
      title: serviceInput.title.trim(),
      category: serviceInput.category,
      department: serviceInput.department,
      sla: serviceInput.sla,
      fee: serviceInput.fee,
      shortDescription: serviceInput.shortDescription,
      eligibility: ['Resident citizen meeting department criteria.'],
      requiredDocuments: serviceInput.requiredDocuments
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      instructions: [
        'Complete service details form accurately.',
        'Upload required supporting proofs.',
        'Track status on Citizen Dashboard.',
      ],
      formFields: [
        {
          name: 'applicantNote',
          label: 'Request Summary / Reference',
          type: 'text',
          required: true,
          placeholder: 'Provide relevant request details',
        },
      ],
      isActive: true,
    };
    updateAndSave((prev) => ({
      ...prev,
      services: [newService, ...prev.services],
    }));
    return newService;
  };

  const toggleServiceActive = async (serviceId) => {
    if (token) {
      apiRequest(`/services/${encodeURIComponent(serviceId)}/toggle`, {
        method: 'PATCH',
        token,
      }).catch(() => {});
    }

    updateAndSave((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, isActive: !s.isActive } : s
      ),
    }));
  };

  const addScheme = async (schemeInput) => {
    if (token) {
      try {
        const res = await apiRequest('/schemes', {
          method: 'POST',
          token,
          body: schemeInput,
        });
        const created = res.data.scheme;
        updateAndSave((prev) => ({
          ...prev,
          schemes: [created, ...prev.schemes],
        }));
        return created;
      } catch {
        // Fallback locally
      }
    }

    const slug = schemeInput.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const newScheme = {
      id: `${slug}-${Date.now().toString().slice(-3)}`,
      title: schemeInput.title.trim(),
      category: schemeInput.category,
      ministry: schemeInput.ministry,
      benefit: schemeInput.benefit,
      audience: schemeInput.audience,
      summary: schemeInput.summary,
      eligibilityCriteria: [schemeInput.eligibilitySummary],
      benefitsList: [schemeInput.benefit],
      requiredDocuments: ['Identity Proof', 'Income / Category Proof'],
      applicationInstructions: ['Apply online via corresponding department service.'],
      relatedIds: [],
      isActive: true,
    };
    updateAndSave((prev) => ({
      ...prev,
      schemes: [newScheme, ...prev.schemes],
    }));
    return newScheme;
  };

  const toggleSchemeActive = async (schemeId) => {
    if (token) {
      apiRequest(`/schemes/${encodeURIComponent(schemeId)}/toggle`, {
        method: 'PATCH',
        token,
      }).catch(() => {});
    }

    updateAndSave((prev) => ({
      ...prev,
      schemes: prev.schemes.map((s) =>
        s.id === schemeId ? { ...s, isActive: !s.isActive } : s
      ),
    }));
  };

  const addAnnouncement = async ({ title, category, summary }) => {
    if (token) {
      try {
        const res = await apiRequest('/announcements', {
          method: 'POST',
          token,
          body: { title, category, summary },
        });
        const created = res.data.announcement;
        updateAndSave((prev) => ({
          ...prev,
          announcements: [created, ...prev.announcements],
        }));
        return created;
      } catch {
        // Fallback locally
      }
    }

    const badgeMap = {
      Deadlines: { badge: 'Deadline', tone: 'warning' },
      'New Schemes': { badge: 'New', tone: 'success' },
      Updates: { badge: 'Update', tone: 'info' },
    };
    const meta = badgeMap[category] || badgeMap.Updates;
    const newNotice = {
      id: `ann-${Date.now()}`,
      category,
      badge: meta.badge,
      tone: meta.tone,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      title: title.trim(),
      summary: summary.trim(),
    };
    updateAndSave((prev) => ({
      ...prev,
      announcements: [newNotice, ...prev.announcements],
    }));
    return newNotice;
  };

  const deleteAnnouncement = async (announcementId) => {
    if (token) {
      apiRequest(`/announcements/${encodeURIComponent(announcementId)}`, {
        method: 'DELETE',
        token,
      }).catch(() => {});
    }

    updateAndSave((prev) => ({
      ...prev,
      announcements: prev.announcements.filter((a) => a.id !== announcementId),
    }));
  };

  const updateSettings = (nextSettings) => {
    updateAndSave((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...nextSettings },
    }));
  };

  const citizenNotifications = state.notifications.filter(
    (n) => (n.audience || 'citizen') === 'citizen'
  );

  return (
    <PortalContext.Provider
      value={{
        applications: state.applications,
        vaultDocuments: state.vaultDocuments,
        allDocuments: state.vaultDocuments,
        appointments: state.appointments,
        notifications: citizenNotifications,
        allNotifications: state.notifications,
        activity: state.activity,
        users: state.users,
        services: state.services,
        schemes: state.schemes,
        announcements: state.announcements,
        settings: state.settings,
        uploadVaultDocument,
        deleteVaultDocument,
        submitApplication,
        reuploadApplicationDocument,
        reviewApplicationDocument,
        updateApplicationStatus,
        getSlotBookedCount,
        hasCitizenConflict,
        bookAppointment,
        cancelAppointment,
        updateAppointmentStatus,
        markNotificationRead,
        markAllNotificationsRead,
        createOfficerAccount,
        toggleUserActive,
        addService,
        toggleServiceActive,
        addScheme,
        toggleSchemeActive,
        addAnnouncement,
        deleteAnnouncement,
        updateSettings,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}
