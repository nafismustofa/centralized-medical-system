function LogoutButton({ label = "Log Out", onClick }) {
  return (
    <button
      onClick={onClick}
      className="px-4 py-2 rounded-lg bg-red-50 text-red-600 font-semibold hover:bg-red-100 transition-colors duration-200 border border-red-200"
    >
      {label}
    </button>
  );
}

export default LogoutButton;
