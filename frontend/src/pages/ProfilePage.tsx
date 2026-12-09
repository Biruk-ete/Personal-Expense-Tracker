import { useState } from "react";
import type { FormEvent } from "react";
import { User, Mail, Save } from "lucide-react";
import { useUser } from "../contexts/UserContext";
import { useTheme } from "../contexts/ThemeContext";
import { userService } from "../services/user.service";
import { getErrorMessage } from "../utils/error";

function ProfilePage() {
  const { user, updateUser } = useUser();
  const { theme } = useTheme();

  const isDark = theme === "dark";

  const [profile, setProfile] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
  });

  const [message, setMessage] = useState("");
  const [hasError, setHasError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const headingClass = isDark ? "text-white" : "text-[#17231F]";

  const labelClass = `mb-2 block text-sm font-medium ${
    isDark ? "text-gray-300" : "text-gray-700"
  }`;

  const inputClass = `w-full rounded-lg border px-4 py-3 text-sm outline-none transition-colors focus:border-[#84CC16] ${
    isDark
      ? "border-gray-700 bg-[#24332C] text-white placeholder:text-gray-500"
      : "border-gray-200 bg-white text-[#17231F]"
  }`;

  const primaryButtonClass = `flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
    isDark
      ? "bg-[#B8F36B] text-[#17231F] hover:bg-[#A6E85A]"
      : "bg-[#17231F] text-white hover:bg-[#263A32]"
  }`;

  const messageClass = `rounded-lg border px-4 py-3 text-sm ${
    hasError
      ? isDark
        ? "border-red-900 bg-red-950/40 text-red-400"
        : "border-red-200 bg-red-50 text-red-700"
      : isDark
        ? "border-green-900 bg-green-950/40 text-green-400"
        : "border-green-200 bg-green-50 text-green-700"
  }`;

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) return;

    setIsSaving(true);
    setMessage("");

    try {
      const updatedUser = await userService.updateProfile({
        name: profile.name,
        email: profile.email,
      });

      updateUser(updatedUser);

      setProfile({
        name: updatedUser.name,
        email: updatedUser.email,
      });

      setHasError(false);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setHasError(true);
      setMessage(getErrorMessage(error, "Unable to update your profile."));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      <div
        className={`rounded-xl border p-6 transition-colors ${
          isDark ? "border-gray-800 bg-[#17231F]" : "border-gray-100 bg-white"
        }`}
      >
        <div className="mb-8 flex items-center gap-4">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full ${
              isDark
                ? "bg-[#24332C] text-[#B8F36B]"
                : "bg-green-50 text-green-700"
            }`}
          >
            <User size={30} />
          </div>

          <div>
            <h2 className={`text-lg font-semibold ${headingClass}`}>
              {user?.name}
            </h2>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className={`font-semibold ${headingClass}`}>
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Update the name and email address associated with your account.
          </p>
        </div>

        {message && (
          <div
            className={`${messageClass} mb-5 flex items-center justify-between`}
          >
            <p>{message}</p>
            <button
              type="button"
              onClick={() => setMessage("")}
              className="ml-4 font-medium hover:opacity-70"
            >
              Dismiss
            </button>
          </div>
        )}

        <form onSubmit={handleProfileSave} className="max-w-2xl space-y-5">
          <div>
            <label className={labelClass}>Full Name</label>

            <div className="relative">
              <User
                size={18}
                className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                required
                maxLength={100}
                value={profile.name}
                onChange={(event) =>
                  setProfile({ ...profile, name: event.target.value })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Email Address</label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                required
                maxLength={255}
                value={profile.email}
                onChange={(event) =>
                  setProfile({ ...profile, email: event.target.value })
                }
                className={`${inputClass} pl-11`}
                placeholder="Enter your email address"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className={primaryButtonClass}
            >
              <Save size={17} />
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
