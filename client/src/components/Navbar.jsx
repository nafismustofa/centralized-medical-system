function Navbar({ children, label, userInfo }) {
  return (
    <nav className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 shadow-lg">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold text-white">{label}</div>
        </div>

        <div className="flex items-center gap-4">
          {userInfo && (
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg px-4 py-2 text-white">
              <div className="text-sm font-semibold">{userInfo.name}</div>
              <div className="text-xs text-indigo-100">ID: {userInfo.id}</div>
            </div>
          )}
          {children}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
