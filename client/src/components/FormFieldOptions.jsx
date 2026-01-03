import { ErrorMessage, Field } from "formik";

function FormFieldOptions({ label, name, as = "select", options = {} }) {
  return (
    <div className="flex flex-col">
      <label className="text-sm font-semibold text-slate-800 mb-2">
        {label}
      </label>
      <Field
        name={name}
        as={as}
        className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-slate-900 transition-all cursor-pointer"
      >
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </Field>
      <ErrorMessage
        name={name}
        component="div"
        className="text-red-600 text-sm mt-2 font-medium"
      />
    </div>
  );
}

export default FormFieldOptions;
