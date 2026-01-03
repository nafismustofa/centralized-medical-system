import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MedicalRecordThumbnail from "../../components/MedicalRecordThumbnail";
import Navbar from "../../components/Navbar";
import LogoutButton from "../../components/LogoutButton";

function PatientHome() {
  const [patientMedicalRecords, setPatientMedicalRecords] = useState([]);
  const [deadBodies, setDeadBodies] = useState([]);
  const [activeTab, setActiveTab] = useState("records");
  const [patient, setPatient] = useState(null);
  const navigate = useNavigate();

  const onLogoutClick = () => {
    sessionStorage.removeItem("accessToken");
    navigate("/patient/login");
  };

  useEffect(() => {
    axios
      .get("http://localhost:3001/patient/", {
        headers: {
          accessToken: sessionStorage.getItem("accessToken"),
        },
      })
      .then((res) => {
        setPatient(res.data);
        return axios.get("http://localhost:3001/medicalrecord", {
          headers: {
            accessToken: sessionStorage.getItem("accessToken"),
          },
        });
      })
      .then((response) => {
        setPatientMedicalRecords(response.data);
      })
      .catch((error) => {
        console.error(error);
        navigate("/patient/login");
      });
  }, [navigate]);

  useEffect(() => {
    if (activeTab === "deadbodies") {
      axios
        .get("http://localhost:3001/deadbody/", {
          headers: {
            accessToken: sessionStorage.getItem("accessToken"),
          },
        })
        .then((response) => {
          setDeadBodies(response.data || []);
        })
        .catch((error) => {
          console.error(error);
          setDeadBodies([]);
        });
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar
        label="Patient Dashboard"
        userInfo={
          patient ? { name: patient.name, id: patient.patient_id } : null
        }
      >
        <LogoutButton onClick={onLogoutClick} />
      </Navbar>

      <div className="max-w-7xl mx-auto p-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex gap-2 border-b-2 border-slate-200">
            <button
              onClick={() => setActiveTab("records")}
              className={`px-6 py-4 font-semibold text-sm transition-all duration-200 ${
                activeTab === "records"
                  ? "border-b-4 border-indigo-600 text-indigo-600"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Medical Records
            </button>
            <button
              onClick={() => setActiveTab("deadbodies")}
              className={`px-6 py-4 font-semibold text-sm transition-all duration-200 ${
                activeTab === "deadbodies"
                  ? "border-b-4 border-indigo-600 text-indigo-600"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Dead Bodies
            </button>
          </div>
        </div>

        {activeTab === "records" ? (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Medical Records
              </h1>
              <p className="text-slate-500">
                Your medical history and prescriptions
              </p>
            </div>
            {patientMedicalRecords.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500 text-lg">No medical records yet</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {patientMedicalRecords.map((rec, idx) => (
                <MedicalRecordThumbnail key={idx} medicalRecord={rec} />
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Dead Bodies
              </h1>
              <p className="text-slate-500">
                Public records of identified deceased individuals
              </p>
            </div>
            {deadBodies.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500 text-lg">No dead bodies found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {deadBodies.map((body, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          ID
                        </p>
                        <p className="text-lg font-semibold text-slate-800 mt-1">
                          {body.deadbody_id}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Gender
                        </p>
                        <p className="text-lg font-semibold text-slate-800 mt-1 capitalize">
                          {body.gender || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Recorded By
                        </p>
                        <p className="text-lg font-semibold text-slate-800 mt-1">
                          {body.EntryBy?.name || body.entry_by || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase">
                          Institute
                        </p>
                        <p className="text-lg font-semibold text-slate-800 mt-1">
                          {body.MedicalInstitute?.name ||
                            body.institute_id ||
                            "N/A"}
                        </p>
                      </div>
                    </div>
                    {(body.identifying_features || body.dna_sequence) && (
                      <div className="pt-4 border-t border-slate-200">
                        {body.identifying_features && (
                          <div className="mb-3">
                            <p className="text-xs font-semibold text-slate-500 uppercase">
                              Identifying Features
                            </p>
                            <p className="text-slate-700 mt-1">
                              {body.identifying_features}
                            </p>
                          </div>
                        )}
                        {body.dna_sequence && (
                          <div>
                            <p className="text-xs font-semibold text-slate-500 uppercase">
                              DNA Sequence
                            </p>
                            <p className="text-slate-700 break-words text-xs font-mono mt-1 bg-slate-50 p-2 rounded">
                              {body.dna_sequence}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default PatientHome;
