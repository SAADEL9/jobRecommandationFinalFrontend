import React, { useEffect, useMemo, useState } from "react";
import api from "../axiosConfig";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Paper,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Stack
} from "@mui/material";

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [CurrentId, setCurrentid] = useState("");
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [feedback, setFeedback] = useState({ open: false, message: "", severity: "success" });

  const statusColor = useMemo(() => ({
    pending: "default",
    accepted: "success",
    rejected: "error"
  }), []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    api
      .get("/api/user/me")
      .then((res) => {
        setCurrentid(res.data?.id);
        const roles = res.data.roles || [];
        if (roles.some((r) => r.name === "ROLE_CANDIDAT")) {
          setRole("by-candidat");
        } else if (roles.some((r) => r.name === "ROLE_RECRUITER")) {
          setRole("by-recruiter");
        }
      })
      .catch((err) => {
        console.error("Failed to fetch user roles:", err);
      });
  }, []);

  useEffect(() => {
    if (!role || !CurrentId) return;
    setLoading(true);
    api
      .get(`/api/applications/${role}/${CurrentId}`)
      .then((res) => {
        setApplications(res.data || []);
      })
      .catch((err) => {
        console.error("Failed to fetch applications:", err);
        setFeedback({ open: true, message: "Failed to load applications", severity: "error" });
      })
      .finally(() => setLoading(false));
  }, [role, CurrentId]);

  const handleUpdateStatus = async (applicationId, newStatus) => {
    try {
      setActionLoadingId(applicationId);
      await api.put(`/api/applications/${applicationId}/status`, null, {
        params: { newStatus }
      });
      setApplications((prev) =>
        (prev || []).map((a) => (a.id === applicationId ? { ...a, status: newStatus } : a))
      );
      setFeedback({ open: true, message: `Marked as ${newStatus}`, severity: "success" });
    } catch (err) {
      console.error("Failed to update status:", err);
      setFeedback({ open: true, message: "Failed to update status", severity: "error" });
    } finally {
      setActionLoadingId(null);
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "");

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h4" gutterBottom>
        {role === "by-recruiter" ? "Applications to Your Offers" : "My Applications"}
      </Typography>
      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight={240}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper elevation={2}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>#</TableCell>
                  <TableCell>Job title</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Applied on</TableCell>
                  <TableCell>Status</TableCell>
                  {role === "by-recruiter" && (
                    <>
                      <TableCell>Candidat first name</TableCell>
                      <TableCell>Candidat last name</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {(applications || []).map((application, index) => {
                  const status = (application.status || "").toLowerCase();
                  return (
                    <TableRow key={application.id ?? index} hover>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell>{application.jobOffer?.title}</TableCell>
                      <TableCell>{application.jobOffer?.location}</TableCell>
                      <TableCell>{application.jobOffer?.type}</TableCell>
                      <TableCell>{formatDate(application.applicationDate)}</TableCell>
                      <TableCell>
                        <Chip
                          label={application.status}
                          color={statusColor[status] || "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      {role === "by-recruiter" && (
                        <>
                          <TableCell>{application.candidat?.firstName}</TableCell>
                          <TableCell>{application.candidat?.lastName}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                disabled={actionLoadingId === application.id || status === "accepted"}
                                onClick={() => handleUpdateStatus(application.id, "accepted")}
                              >
                                {actionLoadingId === application.id ? "..." : "Accept"}
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                disabled={actionLoadingId === application.id || status === "rejected"}
                                onClick={() => handleUpdateStatus(application.id, "rejected")}
                              >
                                Reject
                              </Button>
                            </Stack>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  );
                })}
                {!applications?.length && (
                  <TableRow>
                    <TableCell colSpan={role === "by-recruiter" ? 9 : 6}>
                      <Typography variant="body2" color="text.secondary">
                        No applications found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
      <Snackbar
        open={feedback.open}
        autoHideDuration={3000}
        onClose={() => setFeedback({ ...feedback, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setFeedback({ ...feedback, open: false })}
          severity={feedback.severity}
          sx={{ width: "100%" }}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}