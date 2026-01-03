import axios from "axios";
import { useState } from "react";

function TestResultModal({
  open,
  onClose,
  medical_record_id,
  medical_test,
  onSaved,
}) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!open || !medical_test) return null;

  const submit = () => {
    setLoading(true);
    setError(null);
    axios
      .put(
        `http://localhost:3001/medicalrecord/test/${medical_record_id}/${medical_test.medical_test_id}`,
        { test_result: result },
        { headers: { accessToken: sessionStorage.getItem("accessToken") } }
      )
      .then(() => {
        setLoading(false);
        if (onSaved) onSaved();
      })
      .catch((err) => {
        setError(err.response?.data?.error || "Failed to save test result");
        setLoading(false);
      });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          aria-label="Close"
          className="absolute right-4 top-4 text-slate-500 hover:text-slate-700 text-2xl transition-colors"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Record ID: {medical_record_id}
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          {medical_test.name}
        </h2>
        <div className="text-sm text-slate-600 mb-6 bg-slate-50 p-3 rounded-lg">
          {medical_test.test_type}
        </div>

        <label className="text-sm font-semibold text-slate-800 mb-3 block">
          Enter Test Result
        </label>
        <textarea
          className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900 placeholder-slate-400 transition-all resize-none"
          rows={6}
          value={result}
          onChange={(e) => setResult(e.target.value)}
          placeholder="Type your test results here..."
        />
        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg font-medium flex items-center gap-2">
            <span>✕</span>
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold hover:from-indigo-700 hover:to-indigo-800 transition-all disabled:opacity-50"
            onClick={submit}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Result"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default TestResultModal;
