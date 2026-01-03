import { useEffect, useState } from "react";
import axios from "axios";
import TestResultModal from "./TestResultModal";

function PatientTestList({ patientId, searchClicked }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null);

  const fetch = () => {
    setLoading(true);
    setError(null);
    axios
      .get(`http://localhost:3001/medicalrecord/patient/${patientId}`, {
        headers: { accessToken: sessionStorage.getItem("accessToken") },
      })
      .then((res) => {
        setRecords(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.error || "Failed to fetch records");
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!patientId) return;
    if (!searchClicked) return;
    fetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId, searchClicked]);

  if (!patientId || !searchClicked) return null;

  return (
    <div>
      <h3 className="text-2xl font-bold text-slate-800 mb-6">Assigned Tests</h3>
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block px-6 py-3 bg-indigo-50 text-indigo-600 rounded-lg font-semibold">
            Loading records...
          </div>
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg font-medium flex items-center gap-2">
          <span className="text-lg">✕</span>
          {error}
        </div>
      )}
      {!loading && records.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500 text-lg">
            No records found for this patient
          </p>
        </div>
      )}

      <div className="space-y-6">
        {records.map((rec) => (
          <div
            key={rec.medical_record_id}
            className="bg-white border border-slate-200 rounded-xl shadow-sm p-6"
          >
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
              Record ID: {rec.medical_record_id}
            </div>
            <div className="text-xl font-bold text-slate-800 mb-4">
              Diagnosis: {rec.diagnosis}
            </div>

            <div className="space-y-3">
              {(rec.MedicalTests || []).map((mt, i) => {
                const through =
                  mt.AssignedMedicalTest || mt.AssignedMedicalTests || {};
                return (
                  <div
                    key={i}
                    className="p-4 border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-semibold text-slate-800">
                          {mt.name}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          {mt.test_type}
                        </div>
                      </div>
                      <div className="text-sm">
                        {through.test_completed ? (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                            ✓ Completed
                          </span>
                        ) : (
                          <button
                            className="px-4 py-2 bg-indigo-100 text-indigo-600 hover:bg-indigo-200 font-semibold rounded-lg transition-colors text-xs"
                            onClick={() => {
                              setModalData({
                                medical_record_id: rec.medical_record_id,
                                medical_test: mt,
                              });
                              setModalOpen(true);
                            }}
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-3">
                      {through.test_completed ? (
                        <div className="bg-white p-4 rounded-lg border border-slate-200">
                          <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                            Result
                          </div>
                          <div className="text-slate-800 whitespace-pre-line mb-3">
                            {through.test_result}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center justify-between">
                            <span>
                              Tested by:{" "}
                              <span className="font-semibold text-slate-700">
                                {through.tested_by_name ||
                                  through.tested_by ||
                                  "-"}
                              </span>
                            </span>
                            <span>
                              {through.tested_at
                                ? new Date(through.tested_at).toLocaleString()
                                : "-"}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-sm text-slate-500 italic">
                          Awaiting test completion
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {modalOpen && (
        <TestResultModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          medical_record_id={modalData?.medical_record_id}
          medical_test={modalData?.medical_test}
          onSaved={() => {
            setModalOpen(false);
            fetch();
          }}
        />
      )}
    </div>
  );
}

export default PatientTestList;
