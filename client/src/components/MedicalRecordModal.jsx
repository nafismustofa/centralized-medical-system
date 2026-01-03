function MedicalRecordModal({ open, onClose, medicalRecord }) {
  if (!open) return null;

  const formattedDate = new Date(medicalRecord.diagnosis_date).toLocaleString();
  const medicinesList = medicalRecord.Medicines;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Record ID: {medicalRecord.medical_record_id}
        </div>

        <h2 className="text-3xl font-bold text-slate-800 mb-6">
          {medicalRecord.diagnosis}
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 mb-6">
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
              Diagnosed by
            </div>
            <div className="font-semibold text-slate-800">
              {medicalRecord.Doctor.name}
            </div>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
              Date
            </div>
            <div className="text-slate-800">{formattedDate}</div>
          </div>

          {medicalRecord?.notes && (
            <div className="sm:col-span-2 bg-slate-50 rounded-lg p-4 border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                Notes
              </div>
              <div className="text-slate-800 whitespace-pre-line">
                {medicalRecord.notes}
              </div>
            </div>
          )}

          {/* Prescriptions: prefer associated Medicines with through data */}
          {Array.isArray(medicinesList) && medicinesList.length > 0 ? (
            <div className="sm:col-span-2 bg-slate-50 rounded-lg p-4 border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-4">
                Prescriptions
              </div>
              <div className="space-y-3">
                {medicinesList.map((med, i) => {
                  const through = med.Prescription;
                  return (
                    <div
                      key={i}
                      className="p-4 bg-white border border-slate-200 rounded-lg"
                    >
                      <div className="font-semibold text-slate-800 mb-2">
                        {med.name}
                        <span className="text-sm text-slate-500 ml-2 font-normal">
                          {med.manufacturer}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-xs font-semibold text-slate-500 uppercase">
                            Dosage
                          </div>
                          <div className="text-slate-800 mt-1">
                            {through.dosage}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-500 uppercase">
                            Duration
                          </div>
                          <div className="text-slate-800 mt-1">
                            {through.duration}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            medicalRecord?.prescriptions && (
              <div className="sm:col-span-2 bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                  Prescriptions
                </div>
                <div className="text-slate-800 whitespace-pre-line">
                  {medicalRecord.prescriptions}
                </div>
              </div>
            )
          )}

          {/* Assigned medical tests */}
          {Array.isArray(medicalRecord.MedicalTests) &&
            medicalRecord.MedicalTests.length > 0 && (
              <div className="sm:col-span-2 bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="text-xs font-semibold text-slate-500 uppercase mb-4">
                  Medical Tests
                </div>
                <div className="space-y-3">
                  {medicalRecord.MedicalTests.map((t, i) => {
                    const through = t.AssignedMedicalTest;
                    const completed = Boolean(through?.test_completed);
                    return (
                      <div
                        key={i}
                        className="p-4 bg-white border border-slate-200 rounded-lg flex items-start justify-between"
                      >
                        <div className="flex-1">
                          <div className="font-semibold text-slate-800">
                            {t.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {t.test_type}
                          </div>
                          {through?.test_result && (
                            <div className="text-sm text-slate-700 mt-3 p-2 bg-slate-50 rounded border border-slate-200">
                              <div className="text-xs font-semibold text-slate-500 uppercase mb-1">
                                Result
                              </div>
                              <div>{through.test_result}</div>
                            </div>
                          )}
                        </div>

                        <div className="ml-4">
                          {completed ? (
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                              ✓ Completed
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-semibold">
                              Pending
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
        </div>

        <div className="flex justify-end">
          <button
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold hover:from-indigo-700 hover:to-indigo-800 transition-all"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default MedicalRecordModal;
