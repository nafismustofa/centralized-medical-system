import { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormField from "../../components/FormField";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import SubmitButton from "../../components/SubmitButton";

function PatientLogin() {
  const [showSigninFail, setShowSigninFail] = useState(false);
  const [signinFailText, setSigninFailText] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:3001/patient/", {
        headers: {
          accessToken: sessionStorage.getItem("accessToken"),
        },
      })
      .then(() => {
        navigate("/patient");
      })
      .catch(() => {});
  }, [navigate]);

  const onSubmit = (data) => {
    setShowSigninFail(false);

    axios
      .post("http://localhost:3001/patient/login", data)
      .then((res) => {
        sessionStorage.setItem("accessToken", res.data.accessToken);
        navigate("/patient/");
      })
      .catch((err) => {
        setSigninFailText(err.response?.data?.error || "Login failed");
        setShowSigninFail(true);
      });
  };

  const validationSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),
    password: Yup.string().required("Password is required"),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="mb-2">
            <h1 className="text-3xl font-bold text-slate-800">Welcome Back</h1>
            <p className="text-slate-500 mt-1">Patient Login</p>
          </div>

          <Formik
            onSubmit={onSubmit}
            initialValues={{ email: "", password: "" }}
            validationSchema={validationSchema}
          >
            <Form className="space-y-5 mt-8">
              <FormField label="Email" name="email" type="email" />
              <FormField label="Password" name="password" type="password" />

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Log In
              </button>
            </Form>
          </Formik>

          {showSigninFail && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium flex items-center gap-2">
              <span className="text-lg">✕</span>
              {signinFailText}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-slate-600 text-sm text-center">
              Don't have an account?{" "}
              <a
                href="/patient/signup"
                className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors"
              >
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientLogin;
