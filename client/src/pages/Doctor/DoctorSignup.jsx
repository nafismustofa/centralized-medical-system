import { Formik, Form, FieldArray } from "formik";
import * as Yup from "yup";
import axios from "axios";
import FormField from "../../components/FormField";
import FormFieldOptions from "../../components/FormFieldOptions";
import { useState, useEffect } from "react";
import SubmitButton from "../../components/SubmitButton";

function DoctorSignUp() {
  const [showSignupSuccess, setShowSignupSuccess] = useState(false);
  const [showSignupFail, setShowSignupFail] = useState(false);
  const [signupFailText, setSignupFailText] = useState("");
  const [institutes, setInstitutes] = useState([]);

  const validationSchema = Yup.object().shape({
    email: Yup.string().email("Invalid email").required("Email is required"),

    password: Yup.string().required("Password is required"),

    name: Yup.string().required("Name is required"),

    speciality: Yup.string().required("Speciality is required"),
    workplaces: Yup.array().of(
      Yup.object().shape({
        medical_institute_id: Yup.string().required("Institute is required"),
        designation: Yup.string().required("Designation is required"),
        working_hours: Yup.string().required("Working hours required"),
        chamber_no: Yup.number()
          .typeError("Chamber number must be a number")
          .required("Chamber number is required"),
      })
    ),
  });

  const onSubmit = (data) => {
    setShowSignupSuccess(false);
    setShowSignupFail(false);

    axios
      .post("http://localhost:3001/doctor/signup", data)
      .then(() => {
        setShowSignupSuccess(true);
      })
      .catch((error) => {
        setSignupFailText(error.response.data.error);
        setShowSignupFail(true);
      });
  };

  useEffect(() => {
    axios
      .get("http://localhost:3001/medicalinstitute")
      .then((res) => {
        setInstitutes(res.data || []);
      })
      .catch(() => setInstitutes([]));
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800">
              Create Account
            </h1>
            <p className="text-slate-500 mt-1">Doctor Sign Up</p>
          </div>

          <Formik
            initialValues={{
              email: "",
              password: "",
              name: "",
              speciality: "",
              workplaces: [
                {
                  medical_institute_id: "",
                  designation: "Physician",
                  working_hours: "",
                  chamber_no: "",
                },
              ],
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
                <FormField label="Speciality" name="speciality" />
              </div>

              <div className="border-2 border-slate-200 rounded-xl p-6 bg-slate-50">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-slate-800">
                    Workplaces
                  </h2>
                </div>
                <FieldArray name="workplaces">
                  {(arrayHelpers) => (
                    <div className="space-y-6">
                      {arrayHelpers.form.values.workplaces.map((_, idx) => (
                        <div
                          key={idx}
                          className="space-y-4 p-4 bg-white border border-slate-200 rounded-lg"
                        >
                          <FormFieldOptions
                            label="Institute"
                            name={`workplaces[${idx}].medical_institute_id`}
                            options={institutes.reduce(
                              (acc, it) => ({
                                ...acc,
                                [it.medical_institute_id]: it.name,
                              }),
                              { "": "Select institute" }
                            )}
                          />

                          <FormFieldOptions
                            label="Designation"
                            name={`workplaces[${idx}].designation`}
                            options={{
                              Physician: "Physician",
                              Pathologist: "Pathologist",
                            }}
                          />

                          <FormField
                            label="Working Hours"
                            name={`workplaces[${idx}].working_hours`}
                          />

                          <FormField
                            label="Chamber No"
                            name={`workplaces[${idx}].chamber_no`}
                            type="number"
                          />

                          <div className="flex gap-2 mt-4">
                            <button
                              type="button"
                              className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg font-medium transition-colors"
                              onClick={() => arrayHelpers.remove(idx)}
                            >
                              Remove
                            </button>
                            {idx ===
                              arrayHelpers.form.values.workplaces.length -
                                1 && (
                              <button
                                type="button"
                                className="px-4 py-2 bg-indigo-100 text-indigo-600 hover:bg-indigo-200 rounded-lg font-medium transition-colors"
                                onClick={() =>
                                  arrayHelpers.push({
                                    medical_institute_id: "",
                                    designation: "Physician",
                                    working_hours: "",
                                    chamber_no: "",
                                  })
                                }
                              >
                                + Add Workplace
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </FieldArray>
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
                  href="/doctor/login"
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
                href="/doctor/login"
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

export default DoctorSignUp;
