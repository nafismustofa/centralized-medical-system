import { ErrorMessage, Field } from "formik";

function FormField({ label, name, type = "" }) {
  return (
    <div className="flex flex-col">
      <label className="text-sm font-semibold text-slate-800 mb-2">
        {label}
      </label>
      <Field
        name={name}
        type={type}
        className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900 placeholder-slate-400 transition-all"
      ></Field>
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-600 text-sm mt-2 font-medium"
      />
    </div>
  );
}

export default FormField;
