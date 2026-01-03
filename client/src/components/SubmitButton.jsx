function SubmitButton({ label, type = "submit" }) {
  return (
    <button
      type={type}
      className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
    >
      {label}
    </button>
  );
}

export default SubmitButton;
