import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Medical Project Demo
        </h1>
        <p className="text-sm text-gray-600 mb-6">
          Choose your portal to continue
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/patient/login"
            className="flex-1 inline-block bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 shadow text-center font-medium"
            aria-label="Patient login"
          >
            Patient
          </Link>

          <Link
            to="/doctor/login"
            className="flex-1 inline-block bg-blue-600 text-white py-2 px-4 rounded hover:bg-sky-700 shadow text-center font-medium"
            aria-label="Doctor login"
          >
            Doctor
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
