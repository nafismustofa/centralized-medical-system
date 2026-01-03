import { Formik, Form } from "formik";
import * as Yup from "yup";
import axios from "axios";
import FormField from "../../components/FormField";
import FormFieldOptions from "../../components/FormFieldOptions";
import { useState } from "react";
import SubmitButton from "../../components/SubmitButton";

function PatientSignUp() {
  const [showSignupSuccess, setShowSignupSuccess] = useState(false);
  const [showSignupFail, setShowSignupFail] = useState(false);
  const [signupFailText, setSignupFailText] = useState("");

  const validationSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),

    password: Yup.string().required("Password is required"),

    name: Yup.string().required("Name is required"),

    gender: Yup.string()
      .oneOf(["female", "male", "other"], "Invalid gender")
      .required("Gender is required"),

    date_of_birth: Yup.date().required("Date of birth is required"),

    blood_group: Yup.string()
      .oneOf(
        ["N/A", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
        "Invalid blood group"
      )
      .required("Blood group is required"),
  });

  const onSubmit = (data) => {
    setShowSignupSuccess(false);
    setShowSignupFail(false);

    axios
      .post("http://localhost:3001/patient/signup", data)
      .then(() => {
        setShowSignupSuccess(true);
      })
      .catch((error) => {
        setSignupFailText(error.response.data.error);
        setShowSignupFail(true);
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800">
              Create Account
            </h1>
            <p className="text-slate-500 mt-1">Patient Sign Up</p>
          </div>

          <Formik
            initialValues={{
              email: "",
              password: "",
              name: "",
              gender: "",
              date_of_birth: "",
              blood_group: "N/A",
            }}
            onSubmit={onSubmit}
            validationSchema={validationSchema}
          >
            <Form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Email" name="email" type="email" />
                <FormField label="Password" name="password" type="password" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Name" name="name" />
                <FormFieldOptions
                  label="Gender"
                  name="gender"
                  options={{
                    "": "Select...",
                    female: "Female",
                    male: "Male",
                    other: "Other",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  label="Date of Birth"
                  name="date_of_birth"
                  type="date"
                />
                <FormFieldOptions
                  label="Blood Group"
                  name="blood_group"
                  options={{
                    "N/A": "N/A",
                    "A+": "A+",
                    "A-": "A-",
                    "B+": "B+",
                    "B-": "B-",
                    "AB+": "AB+",
                    "AB-": "AB-",
                    "O+": "O+",
                    "O-": "O-",
                  }}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-indigo-800 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Create Account
              </button>
            </Form>
          </Formik>

          {showSignupSuccess && (
            <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 font-medium flex items-center gap-2">
              <span className="text-lg">✓</span>
              <span>
                Sign up successful. Please{" "}
                <a
                  href="/patient/login"
                  className="font-semibold hover:underline"
                >
                  log in
                </a>{" "}
                to access your account.
              </span>
            </div>
          )}

          {showSignupFail && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 font-medium flex items-center gap-2">
              <span className="text-lg">✕</span>
              {signupFailText}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-slate-600 text-sm text-center">
              Already have an account?{" "}
              <a
                href="/patient/login"
                className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors"
              >
                Log in
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientSignUp;
