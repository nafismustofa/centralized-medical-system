import { useState, useEffect, useRef } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormField from "../../components/FormField";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../components/SubmitButton";
import Navbar from "../../components/Navbar";
import LogoutButton from "../../components/LogoutButton";
import PatientTestList from "../../components/PatientTestList";

function DoctorHome() {
  // Doctor and tab state
  const [doctor, setDoctor] = useState(null);
  const [allowedTabs, setAllowedTabs] = useState(["diagnosis"]);
  const [activeTab, setActiveTab] = useState("diagnosis");

  // Institute state
  const [institutes, setInstitutes] = useState([]);

  // Dead body form state
  const [deadBodyForm, setDeadBodyForm] = useState({
    gender: "",
    institute_id: "",
    identifying_features: "",
    dna_sequence: "",
  });

  // Diagnosis state
  const [showDiagnosisSuccessful, setShowDiagnosisSuccessful] = useState(false);
  const [showDiagnosisFail, setShowDiagnosisFail] = useState(false);
  const [diagnosisFailText, setDiagnosisFailText] = useState("");

  // Test state
  const [showTestSuccess, setShowTestSuccess] = useState(false);
  const [showTestFail, setShowTestFail] = useState(false);
  const [testFailText, setTestFailText] = useState("");

  // Dead body state
  const [showDeadBodySuccessful, setShowDeadBodySuccessful] = useState(false);
  const [showDeadBodyFail, setShowDeadBodyFail] = useState(false);
  const [deadBodyFailText, setDeadBodyFailText] = useState("");

  // Test form state
  const [testForm, setTestForm] = useState({
    medical_record_id: "",
    medical_test_id: "",
    test_result: "",
  });

  // Patient search state
  const [patientSearchId, setPatientSearchId] = useState("");
  const [searchClicked, setSearchClicked] = useState(false);

  const navigate = useNavigate();

  // Medicine and test options state
  const [medicinesOptions, setMedicinesOptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [medicalTestsOptions, setMedicalTestsOptions] = useState([]);
  const [medicalTests, setMedicalTests] = useState([]);
  const formikRef = useRef(null);

  const onLogoutClick = () => {
    sessionStorage.removeItem("accessToken");
    navigate("/doctor/login");
  };

  useEffect(() => {
    axios
      .get("http://localhost:3001/doctor/", {
        headers: {
          accessToken: sessionStorage.getItem("accessToken"),
        },
      })
      .then((res) => {
        const doc = res.data || null;
        setDoctor(doc);
        const workplaces = doc?.DoctorWorkplaces || [];
        const designations = workplaces.map((w) =>
          (w.designation || "").toLowerCase()
        );
        const canTest = designations.some(
          (d) =>
            d.includes("path") || d.includes("lab") || d.includes("pathologist")
        );
        const canDiagnose =
          designations.length === 0 ||
          designations.some(
            (d) =>
              d.includes("clinic") ||
              d.includes("phys") ||
              d.includes("consult") ||
              d.includes("doctor")
          ) ||
          !canTest;
        const canAddDeadBody = designations.some(
          (d) =>
            d.includes("forensic") ||
            d.includes("mort") ||
            d.includes("path") ||
            d.includes("coroner")
        );
        // allow physicians to add dead bodies as well
        const isPhysician = designations.some(
          (d) => d.includes("phys") || d.includes("physician")
        );
        const finalCanAddDeadBody = canAddDeadBody || isPhysician;
        const tabs = [];
        if (canDiagnose) tabs.push("diagnosis");
        if (canTest) tabs.push("test");
        if (finalCanAddDeadBody) tabs.push("deadbody");
        setAllowedTabs(tabs.length ? tabs : ["diagnosis"]);
        if (!tabs.includes(activeTab)) setActiveTab(tabs[0] || "diagnosis");
      })
      .catch(() => {
        navigate("/doctor/login");
      });
  }, [navigate, activeTab]);

  // fetch medicines list for dropdown
  useEffect(() => {
    axios
      .get("http://localhost:3001/medicine/")
      .then((res) => setMedicinesOptions(res.data || []))
      .catch(() => setMedicinesOptions([]));
  }, []);

  // fetch medical tests list for dropdown
  useEffect(() => {
    axios
      .get("http://localhost:3001/medicaltest/")
      .then((res) => setMedicalTestsOptions(res.data || []))
      .catch(() => setMedicalTestsOptions([]));
  }, []);

  // fetch institutes list for dead body form
  useEffect(() => {
    axios
      .get("http://localhost:3001/medicalinstitute/")
      .then((res) => setInstitutes(res.data || []))
      .catch(() => setInstitutes([]));
  }, []);

  const onSubmit = (data) => {
    setShowDiagnosisSuccessful(false);
    setShowDiagnosisFail(false);
    // Frontend validation: ensure any added medicines/tests are properly filled
    if (Array.isArray(medicines) && medicines.length > 0) {
      for (const m of medicines) {
        if (!m || !m.medicine_id) {
          setDiagnosisFailText(
            "Please select a medicine for each prescription."
          );
          setShowDiagnosisFail(true);
          return;
        }
      }
    }

    if (Array.isArray(medicalTests) && medicalTests.length > 0) {
      for (const t of medicalTests) {
        if (!t || !t.medical_test_id) {
          setDiagnosisFailText("Please select a test for each ordered test.");
          setShowDiagnosisFail(true);
          return;
        }
      }
    }

    // Ensure medicine fields are non-null and types are correct
    const cleanedMedicines = medicines.map((m) => ({
      medicine_id: m.medicine_id ? Number(m.medicine_id) : null,
      dosage: m.dosage || "1 tablet",
      duration: m.duration || "7 days",
    }));

    const payload = { ...data };

    // include medicines only if any were added
    if (cleanedMedicines.length > 0) payload.medicines = cleanedMedicines;

    // attach medical tests if any
    const cleanedTests = medicalTests.map((t) => ({
      medical_test_id: t.medical_test_id ? Number(t.medical_test_id) : null,
    }));

    if (cleanedTests.length > 0) payload.medical_tests = cleanedTests;
    axios
      .post("http://localhost:3001/medicalrecord/", payload, {
        headers: {
          accessToken: sessionStorage.getItem("accessToken"),
        },
      })
      .then(() => {
        setShowDiagnosisSuccessful(true);
        // reset medicines and form
        setMedicines([]);
        setMedicalTests([]);
        if (formikRef.current) {
          formikRef.current.resetForm();
        }
      })
      .catch((err) => {
        setDiagnosisFailText(
          err.response?.data?.error || "Failed to add diagnosis"
        );
        setShowDiagnosisFail(true);
      });
  };

  const validationSchema = Yup.object().shape({
    patient_id: Yup.number().required("Patient ID is required"),
    diagnosis: Yup.string().required("Diagnosis is required"),
  });

  const onTestSubmit = () => {
    setShowTestSuccess(false);
    setShowTestFail(false);
    const { medical_record_id, medical_test_id, test_result } = testForm;
    if (!medical_record_id || !medical_test_id) {
      setTestFailText("Medical record ID and test ID are required");
      setShowTestFail(true);
      return;
    }

    axios
      .put(
        `http://localhost:3001/medicalrecord/test/${medical_record_id}/${medical_test_id}`,
        { test_result },
        {
          headers: {
            accessToken: sessionStorage.getItem("accessToken"),
          },
        }
      )
      .then(() => {
        setShowTestSuccess(true);
        setTestForm({
          medical_record_id: "",
          medical_test_id: "",
          test_result: "",
        });
      })
      .catch((err) => {
        setTestFailText(err.response?.data?.error || "Failed to update test");
        setShowTestFail(true);
      });
  };

  const onDeadBodySubmit = () => {
    setShowDeadBodySuccessful(false);
    setShowDeadBodyFail(false);
    if (!deadBodyForm.gender || !deadBodyForm.institute_id) {
      setDeadBodyFailText("Gender and Institute are required");
      setShowDeadBodyFail(true);
      return;
    }
    axios
      .post(
        "http://localhost:3001/deadbody/",
        {
          gender: deadBodyForm.gender,
          institute_id: Number(deadBodyForm.institute_id),
          identifying_features: deadBodyForm.identifying_features,
          dna_sequence: deadBodyForm.dna_sequence,
        },
        { headers: { accessToken: sessionStorage.getItem("accessToken") } }
      )
      .then(() => {
        setShowDeadBodySuccessful(true);
        setDeadBodyForm({
          gender: "",
          institute_id: "",
          identifying_features: "",
          dna_sequence: "",
        });
      })
      .catch((err) => {
        setDeadBodyFailText(
          err.response?.data?.error || "Failed to add dead body"
        );
        setShowDeadBodyFail(true);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar
        label="Doctor Dashboard"
        userInfo={doctor ? { name: doctor.name, id: doctor.doctor_id } : null}
      >
        <LogoutButton onClick={onLogoutClick} />
      </Navbar>

      <div className="max-w-7xl mx-auto p-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex gap-2 border-b-2 border-slate-200">
            {allowedTabs.includes("diagnosis") && (
              <button
                onClick={() => setActiveTab("diagnosis")}
                className={`px-6 py-4 font-semibold text-sm transition-all duration-200 ${
                  activeTab === "diagnosis"
                    ? "border-b-4 border-indigo-600 text-indigo-600"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Add Diagnosis
              </button>
            )}

            {allowedTabs.includes("test") && (
              <button
                onClick={() => setActiveTab("test")}
                className={`px-6 py-4 font-semibold text-sm transition-all duration-200 ${
                  activeTab === "test"
                    ? "border-b-4 border-indigo-600 text-indigo-600"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Complete Test
              </button>
            )}
            {allowedTabs.includes("deadbody") && (
              <button
                onClick={() => setActiveTab("deadbody")}
                className={`px-6 py-4 font-semibold text-sm transition-all duration-200 ${
                  activeTab === "deadbody"
                    ? "border-b-4 border-indigo-600 text-indigo-600"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Add Dead Body
              </button>
            )}
          </div>
        </div>

        {activeTab === "diagnosis" && (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Prescription
              </h1>
              <p className="text-slate-500">
                Add patient diagnosis and prescribe medicines and tests
              </p>
            </div>
            <Formik
              innerRef={formikRef}
              onSubmit={onSubmit}
              initialValues={{ patient_id: "", diagnosis: "" }}
              validationSchema={validationSchema}
            >
              <Form className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <FormField
                    label="Patient ID"
                    name="patient_id"
                    type="number"
                  />
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <FormField label="Diagnosis" name="diagnosis" />
                </div>

                {/* Medicines picker */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <label className="text-base font-semibold text-slate-800">
                        Prescribed Medicines
                      </label>
                      <p className="text-sm text-slate-500 mt-1">
                        Add medications for the patient
                      </p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg font-medium transition-colors"
                      onClick={() =>
                        setMedicines((prev) => [
                          ...prev,
                          {
                            medicine_id: "",
                            dosage: "1 tablet",
                            duration: "7 days",
                          },
                        ])
                      }
                    >
                      <span className="text-lg">+</span> Add Medicine
                    </button>
                  </div>

                  {medicines.length === 0 && (
                    <div className="text-center py-6 text-slate-400">
                      <p className="text-sm">No medicines added yet</p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {medicines.map((m, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-3 items-center p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors"
                      >
                        <select
                          className="col-span-5 border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                          value={m.medicine_id}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMedicines((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], medicine_id: val };
                              return copy;
                            });
                          }}
                        >
                          <option value="">Select medicine</option>
                          {medicinesOptions.map((opt) => (
                            <option
                              key={opt.medicine_id}
                              value={opt.medicine_id}
                            >
                              {opt.name} - {opt.manufacturer}
                            </option>
                          ))}
                        </select>

                        <input
                          className="col-span-3 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                          placeholder="Dosage"
                          value={m.dosage}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMedicines((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], dosage: val };
                              return copy;
                            });
                          }}
                        />

                        <input
                          className="col-span-2 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                          placeholder="Duration"
                          value={m.duration}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMedicines((prev) => {
                              const copy = [...prev];
                              copy[idx] = { ...copy[idx], duration: val };
                              return copy;
                            });
                          }}
                        />

                        <div className="col-span-2 flex items-center justify-end">
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded transition-colors font-medium text-sm"
                            onClick={() =>
                              setMedicines((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Medical tests picker */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <label className="text-base font-semibold text-slate-800">
                        Ordered Tests
                      </label>
                      <p className="text-sm text-slate-500 mt-1">
                        Order medical tests for the patient
                      </p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg font-medium transition-colors"
                      onClick={() =>
                        setMedicalTests((prev) => [
                          ...prev,
                          { medical_test_id: "" },
                        ])
                      }
                    >
                      <span className="text-lg">+</span> Add Test
                    </button>
                  </div>

                  {medicalTests.length === 0 && (
                    <div className="text-center py-6 text-slate-400">
                      <p className="text-sm">No tests added yet</p>
                    </div>
                  )}

                  <div className="space-y-3">
                    {medicalTests.map((t, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-3 items-center p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors"
                      >
                        <select
                          className="col-span-10 border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                          value={t.medical_test_id}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMedicalTests((prev) => {
                              const copy = [...prev];
                              copy[idx] = {
                                ...copy[idx],
                                medical_test_id: val,
                              };
                              return copy;
                            });
                          }}
                        >
                          <option value="">Select test</option>
                          {medicalTestsOptions.map((opt) => (
                            <option
                              key={opt.medical_test_id}
                              value={opt.medical_test_id}
                            >
                              {opt.name} - {opt.test_type}
                            </option>
                          ))}
                        </select>

                        <div className="col-span-2 flex items-center justify-end">
                          <button
                            type="button"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded transition-colors font-medium text-sm"
                            onClick={() =>
                              setMedicalTests((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  Submit Prescription
                </button>
              </Form>
            </Formik>

            {showDiagnosisSuccessful && (
              <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 font-medium flex items-center gap-2">
                <span className="text-lg">✓</span>
                Diagnosis added successfully
              </div>
            )}

            {showDiagnosisFail && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium flex items-center gap-2">
                <span className="text-lg">✕</span>
                {diagnosisFailText}
              </div>
            )}
          </>
        )}

        {activeTab === "test" && (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Complete Medical Test
              </h1>
              <p className="text-slate-500">
                Search for a patient and complete their medical tests
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200 mb-8">
              <label className="text-base font-semibold text-slate-800 mb-3 block">
                Search Patient by ID
              </label>
              <div className="flex gap-3">
                <input
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-slate-900 placeholder-slate-400"
                  value={patientSearchId}
                  onChange={(e) => setPatientSearchId(e.target.value)}
                  placeholder="Enter patient ID"
                />
                <button
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg whitespace-nowrap"
                  onClick={() => setSearchClicked((s) => !s)}
                >
                  Search
                </button>
              </div>
            </div>

            {patientSearchId && (
              <PatientTestList
                patientId={patientSearchId}
                searchClicked={searchClicked}
              />
            )}
          </>
        )}

        {activeTab === "deadbody" && (
          <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-slate-800 mb-2">
                Add Dead Body
              </h1>
              <p className="text-slate-500">
                Record and document deceased body information
              </p>
            </div>

            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <label className="text-base font-semibold text-slate-800 mb-3 block">
                    Gender
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
                    value={deadBodyForm.gender}
                    onChange={(e) =>
                      setDeadBodyForm({
                        ...deadBodyForm,
                        gender: e.target.value,
                      })
                    }
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                  <label className="text-base font-semibold text-slate-800 mb-3 block">
                    Medical Institute
                  </label>
                  <select
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
                    value={deadBodyForm.institute_id}
                    onChange={(e) =>
                      setDeadBodyForm({
                        ...deadBodyForm,
                        institute_id: e.target.value,
                      })
                    }
                  >
                    <option value="">Select institute</option>
                    {institutes.map((inst) => (
                      <option
                        key={inst.medical_institute_id}
                        value={inst.medical_institute_id}
                      >
                        {inst.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <label className="text-base font-semibold text-slate-800 mb-3 block">
                  Identifying Features
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 placeholder-slate-400 resize-none"
                  rows="4"
                  placeholder="Enter identifying features..."
                  value={deadBodyForm.identifying_features}
                  onChange={(e) =>
                    setDeadBodyForm({
                      ...deadBodyForm,
                      identifying_features: e.target.value,
                    })
                  }
                ></textarea>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-200">
                <label className="text-base font-semibold text-slate-800 mb-3 block">
                  DNA Sequence
                </label>
                <textarea
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 placeholder-slate-400 resize-none"
                  rows="4"
                  placeholder="Enter DNA sequence..."
                  value={deadBodyForm.dna_sequence}
                  onChange={(e) =>
                    setDeadBodyForm({
                      ...deadBodyForm,
                      dna_sequence: e.target.value,
                    })
                  }
                ></textarea>
              </div>

              <button
                onClick={onDeadBodySubmit}
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Add Dead Body
              </button>
            </div>

            {showDeadBodySuccessful && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 font-medium flex items-center gap-2">
                <span className="text-lg">✓</span>
                Dead body added successfully
              </div>
            )}
            {showDeadBodyFail && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium flex items-center gap-2">
                <span className="text-lg">✕</span>
                {deadBodyFailText}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DoctorHome;
