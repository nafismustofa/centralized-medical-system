import { useState } from "react";
import MedicalRecordModal from "./MedicalRecordModal";

function MedicalRecordThumbnail({ medicalRecord }) {
  const [open, setOpen] = useState(false);

  const formattedDate = new Date(
    medicalRecord.diagnosis_date
  ).toLocaleDateString();

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
        className="w-full bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-200 cursor-pointer flex flex-col justify-between"
      >
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            Record ID: {medicalRecord.medical_record_id}
          </div>
        </div>

        <div className="mb-4">
          <div className="text-xl font-bold text-slate-800">
            {medicalRecord.diagnosis}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="text-sm text-slate-600">
            Dr.{" "}
            <span className="font-semibold text-slate-800">
              {medicalRecord.Doctor.name}
            </span>
          </div>

          {formattedDate && (
            <div className="text-xs font-medium text-slate-500">
              {formattedDate}
            </div>
          )}
        </div>
      </div>

      <MedicalRecordModal
        open={open}
        onClose={() => setOpen(false)}
        medicalRecord={medicalRecord}
      />
    </>
  );
}

export default MedicalRecordThumbnail;
