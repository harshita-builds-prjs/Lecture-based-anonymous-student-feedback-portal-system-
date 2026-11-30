import { useState } from "react";
import { supabase } from "../lib/supabase";
import { BATCHES, SUBJECTS_BY_BATCH } from "../lib/subjects";

export default function SignUp({ goToSignIn }: any) {
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [batch, setBatch] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [teacherCode, setTeacherCode] = useState("");

  const TEACHER_SECRET = import.meta.env.VITE_TEACHER_ACCESS_CODE || "ADMIN123";

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    if (!name || !email || !password) {
      alert("Please fill all fields.");
      return;
    }

    if (role === "teacher" && teacherCode !== TEACHER_SECRET) {
      alert("Invalid Teacher Access Code. Please contact administration.");
      return;
    }

    try {
      setLoading(true);

      const formattedRole = role.charAt(0).toUpperCase() + role.slice(1);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            role: formattedRole,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes("rate limit")) {
          alert("Rate limit exceeded! Supabase only allows 3 emails per hour on the free tier. To fix this, go to Supabase Dashboard -> Authentication -> Providers -> Email, and disable 'Confirm email'.");
        } else {
          alert(error.message);
        }
        return;
      }

      if (!data.user) {
        alert("Account created, but user data was not returned.");
        return;
      }

      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        name: name,
        email: email,
        role: formattedRole,
        batch: role === "student" ? batch : null,
        subjects: role === "student" ? selectedSubjects : null,
      });

      if (profileError) {
        console.error("Profile insert error:", profileError);
        alert("Profile save failed: " + profileError.message);
        return;
      }

      alert("Account created successfully! Please check your email.");
      goToSignIn();
    } catch (err: any) {
      alert(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-8 text-white text-center">
          <h1 className="text-3xl sm:text-4xl font-bold">Get Started</h1>
          <p className="mt-2 text-sm sm:text-base text-white/90">
            Create your account to begin
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <form onSubmit={handleSignUp} className="space-y-6">
            <div>
              <label className="block text-base font-medium text-slate-800 mb-2">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-slate-800 mb-3">
                I am a...
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`rounded-2xl border-2 px-4 py-5 text-center transition ${role === "student"
                    ? "border-teal-500 bg-teal-50 shadow-sm"
                    : "border-slate-200 hover:border-teal-300"
                    }`}
                >
                  <div className="text-2xl mb-2">🎓</div>
                  <div className={`font-semibold ${role === "student" ? "text-teal-700" : ""}`}>
                    Student
                  </div>
                  <div className="text-xs text-slate-500">
                    Give anonymous feedback
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`rounded-2xl border-2 px-4 py-5 text-center transition ${role === "teacher"
                    ? "border-teal-500 bg-teal-50 shadow-sm"
                    : "border-slate-200 hover:border-teal-300"
                    }`}
                >
                  <div className="text-2xl mb-2">📚</div>
                  <div className={`font-semibold ${role === "teacher" ? "text-teal-700" : ""}`}>
                    Teacher
                  </div>
                  <div className="text-xs text-slate-500">
                    Create lectures & analytics
                  </div>
                </button>
              </div>
            </div>

            {role === "student" && (
              <>
                <div>
                  <label className="block text-base font-medium text-slate-800 mb-2">
                    Batch / Year
                  </label>
                  <select
                    value={batch}
                    onChange={(e) => {
                      setBatch(e.target.value);
                      setSelectedSubjects([]); // Reset subjects when batch changes
                    }}
                    className="w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none bg-white"
                  >
                    <option value="" disabled>Select your batch</option>
                    {BATCHES.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                {batch && SUBJECTS_BY_BATCH[batch]?.length > 0 && (
                  <div>
                    <label className="block text-base font-medium text-slate-800 mb-2">
                      Select your subjects
                    </label>
                    <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-xl p-4 bg-slate-50">
                      {SUBJECTS_BY_BATCH[batch].map((sub) => (
                        <label key={sub} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedSubjects.includes(sub)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedSubjects([...selectedSubjects, sub]);
                              } else {
                                setSelectedSubjects(
                                  selectedSubjects.filter((s) => s !== sub)
                                );
                              }
                            }}
                            className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500 border-slate-300"
                          />
                          <span className="text-slate-700">{sub}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {role === "teacher" && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5 mb-4">
                <label className="block text-base font-medium text-orange-900 mb-2">
                  🔒 Teacher Access Code
                </label>
                <input
                  type="password"
                  placeholder="Enter secret code"
                  value={teacherCode}
                  onChange={(e) => setTeacherCode(e.target.value)}
                  className="w-full rounded-xl border border-orange-300 px-4 py-3 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none bg-white"
                />
                <p className="text-xs text-orange-700 mt-2">
                  Required to verify your authorization as faculty.
                </p>
              </div>
            )}

            <div>
              <label className="block text-base font-medium text-slate-800 mb-2">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none"
              />
            </div>

            <div>
              <label className="block text-base font-medium text-slate-800 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-300 px-4 py-3 pr-12 focus:border-teal-500 focus:ring-4 focus:ring-teal-100 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-teal-600"
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 text-white py-3 rounded-2xl font-semibold hover:bg-teal-700 transition disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <span
              onClick={goToSignIn}
              className="text-teal-600 font-medium cursor-pointer hover:underline"
            >
              Sign in
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}