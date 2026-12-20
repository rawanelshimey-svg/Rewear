import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";

import React, {
  useEffect,
  useState,
  useRef
} from "react";

import {
  useNavigate
} from "react-router-dom";

import { useLanguage } from "../components/context/LanguageContext";

import {
  compressProfilePhoto
} from "../components/utils/profilePhoto";

import "../assets/styles/EditProfileExperience.css";


// ==========================================
// ENGLISH AND ARABIC TRANSLATIONS
// ==========================================

const editText = {

  en: {
    eyebrow: "YOUR PERSONAL SPACE",
    title: "Make it yours.",
    subtitle: "Every journey begins with your story.",

    name: "Full name",
    bio: "About me",
    bioPlaceholder: "Tell us a little about yourself...",

    photo: "Profile photograph",
    photoAlt: "Profile photograph preview",

    upload: "Upload photograph",
    change: "Change photograph",
    remove: "Remove photograph",

    photoHelp: "JPG, PNG or WebP · Maximum 5 MB",
    photoProcessing: "Preparing your photograph...",

    photoReady: "Photograph ready. Save changes to update your profile.",
    photoRemoved: "Photograph removed. Save changes to confirm.",

    save: "Save changes",
    saving: "Saving your changes...",
    cancel: "Cancel",

    loading: "Loading your profile...",
    loadError: "Could not load your profile.",
    saveError: "Could not save your changes.",
    connectionError: "Could not connect to the server.",

    retry: "Try again",

    nameRequired: "Please enter a valid full name.",
    bioTooLong: "Your biography must not exceed 1000 characters.",

    invalidType: "Please select a JPG, PNG or WebP photograph.",
    fileTooLarge: "Please select a photograph smaller than 5 MB.",
    invalidPhoto: "This photograph could not be opened.",
    imageDimensions: "This photograph is too large. Please choose a smaller image.",
    compressionFailed: "Could not prepare your photograph. Please try another image."

  },

  ar: {
    eyebrow: "مساحتك الشخصية",
    title: "اجعلها مساحتك.",
    subtitle: "كل رحلة تبدأ بقصتك.",

    name: "الاسم الكامل",
    bio: "نبذة عني",
    bioPlaceholder: "أخبرنا قليلاً عن نفسك...",

    photo: "الصورة الشخصية",
    photoAlt: "معاينة الصورة الشخصية",

    upload: "تحميل صورة",
    change: "تغيير الصورة",
    remove: "إزالة الصورة",

    photoHelp: "JPG أو PNG أو WebP · الحد الأقصى ٥ ميجابايت",
    photoProcessing: "جارٍ تجهيز صورتك...",

    photoReady: "الصورة جاهزة. احفظ التغييرات لتحديث حسابك.",
    photoRemoved: "تمت إزالة الصورة. احفظ التغييرات للتأكيد.",

    save: "حفظ التغييرات",
    saving: "جارٍ حفظ التغييرات...",
    cancel: "إلغاء",

    loading: "جارٍ تحميل حسابك...",
    loadError: "تعذر تحميل حسابك الشخصي.",
    saveError: "تعذر حفظ التغييرات.",
    connectionError: "تعذر الاتصال بالخادم.",

    retry: "حاول مرة أخرى",

    nameRequired: "يرجى إدخال اسم كامل صالح.",
    bioTooLong: "يجب ألا تتجاوز النبذة الشخصية ١٠٠٠ حرف.",

    invalidType: "يرجى اختيار صورة بصيغة JPG أو PNG أو WebP.",
    fileTooLarge: "يرجى اختيار صورة أصغر من ٥ ميجابايت.",
    invalidPhoto: "تعذر فتح هذه الصورة.",
    imageDimensions: "أبعاد الصورة كبيرة جداً. يرجى اختيار صورة أصغر.",
    compressionFailed: "تعذر تجهيز الصورة. يرجى تجربة صورة أخرى."

  }

};


// ==========================================
// EDIT PROFILE COMPONENT
// ==========================================

function EditProfile() {

  const { language } = useLanguage();

  const isArabic = language === "ar";

  const t = editText[isArabic ? "ar" : "en"];

  const navigate = useNavigate();

  const fileInput = useRef(null);

  const photoBusy = useRef(false);

  const [name, setName] = useState("");

  const [bio, setBio] = useState("");

  const [profilePicture, setProfilePicture] =
    useState("");

  const [photoChanged, setPhotoChanged] =
    useState(false);

  const [photoFailed, setPhotoFailed] =
    useState(false);

  const [processingPhoto, setProcessingPhoto] =
    useState(false);

  const [photoMessage, setPhotoMessage] =
    useState("");

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [saveError, setSaveError] = useState("");

  const [retry, setRetry] = useState(0);


  // ========================================
  // LOAD EXISTING PROFILE
  // ========================================

  useEffect(() => {

    const token = localStorage.getItem("token");

    if (!token) {

      navigate("/login", { replace: true });

      return;

    }

    const controller = new AbortController();


    async function loadProfile() {

      setLoading(true);

      setError("");

      try {

        const response = await fetch(

          `${REWEAR_API_BASE}/profile`,

          {

            headers: {
              Authorization: `Bearer ${token}`
            },

            signal: controller.signal

          }

        );

        if (controller.signal.aborted) return;

        if (
          localStorage.getItem("token") !== token
        ) return;


        if (response.status === 401) {

          localStorage.removeItem("token");

          localStorage.removeItem("user");

          navigate("/login", { replace: true });

          return;

        }


        const data = await response.json();

        if (controller.signal.aborted) return;

        if (!response.ok || !data.user) {

          setError("loadError");

          return;

        }

        setName(data.user.name || "");

        setBio(data.user.bio || "");

        setProfilePicture(
          data.user.profilePicture || ""
        );

        setPhotoChanged(false);

        setPhotoFailed(false);

        setPhotoMessage("");

      } catch (error) {

        if (!controller.signal.aborted) {

          setError("connectionError");

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }

    loadProfile();

    return () => controller.abort();

  }, [navigate, retry]);


  // ========================================
  // SELECT AND COMPRESS PHOTOGRAPH
  // ========================================

  const handlePhotoUpload = async (event) => {

    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || photoBusy.current || saving) {

      return;

    }

    photoBusy.current = true;

    setProcessingPhoto(true);

    setSaveError("");

    setPhotoMessage("");

    try {

      const compressedPhoto =
        await compressProfilePhoto(file);

      setProfilePicture(compressedPhoto);

      setPhotoChanged(true);

      setPhotoFailed(false);

      setPhotoMessage("photoReady");

    } catch (error) {

      setSaveError(

        editText.en[error.code]

          ? error.code

          : "compressionFailed"

      );

    } finally {

      photoBusy.current = false;

      setProcessingPhoto(false);

    }

  };


  // ========================================
  // REMOVE PHOTOGRAPH
  // ========================================

  const handleRemovePhoto = () => {

    if (saving || photoBusy.current) return;

    setProfilePicture("");

    setPhotoChanged(true);

    setPhotoFailed(false);

    setSaveError("");

    setPhotoMessage("photoRemoved");

  };


  // ========================================
  // SAVE PROFILE TO MONGODB
  // ========================================

  const handleUpdate = async (event) => {

    event.preventDefault();

    if (saving || photoBusy.current) return;

    setSaveError("");


    if (
      !name.trim() ||
      name.trim().length > 120
    ) {

      setSaveError("nameRequired");

      return;

    }

    if (bio.length > 1000) {

      setSaveError("bioTooLong");

      return;

    }


    const token = localStorage.getItem("token");

    if (!token) {

      navigate("/login", { replace: true });

      return;

    }

    setSaving(true);

    try {

      const updates = {

        name: name.trim(),

        bio: bio.trim()

      };


      // Preserve the existing photograph unless
      // the user changes or removes it.

      if (photoChanged) {

        updates.profilePicture =
          profilePicture;

      }


      const response = await fetch(

        `${REWEAR_API_BASE}/profile`,

        {

          method: "PUT",

          headers: {

            "Content-Type": "application/json",

            Authorization: `Bearer ${token}`

          },

          body: JSON.stringify(updates)

        }

      );


      if (
        localStorage.getItem("token") !== token
      ) return;


      if (response.status === 401) {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        navigate("/login", { replace: true });

        return;

      }


      const data = await response.json();

      if (!response.ok || !data.user) {

        const errorCodes = {

          INVALID_NAME: "nameRequired",

          INVALID_BIO: "bioTooLong",

          INVALID_PHOTO: "invalidPhoto"

        };

        setSaveError(

          errorCodes[data.code] ||

          "saveError"

        );

        return;

      }


      localStorage.setItem(

        "user",

        JSON.stringify(data.user)

      );

      navigate("/profile", { replace: true });

    } catch (error) {

      setSaveError("connectionError");

    } finally {

      setSaving(false);

    }

  };


  // ========================================
  // PERSONAL INITIALS
  // ========================================

  const initials = name

    .trim()

    .split(/\s+/)

    .filter(Boolean)

    .slice(0, 2)

    .map(word => word[0])

    .join("")

    .toUpperCase() || "RW";


  const busy = saving || processingPhoto;


  // ========================================
  // EDIT PROFILE INTERFACE
  // ========================================

  return (

    <main
      className="rewear-edit-page"
      dir={isArabic ? "rtl" : "ltr"}
    >

      <section className="rewear-edit-heading">

        <p className="editorial-eyebrow">

          {t.eyebrow}

        </p>

        <h1>{t.title}</h1>

        <p>{t.subtitle}</p>

      </section>


      {loading ? (

        <div
          className="rewear-edit-state"
          role="status"
        >

          {t.loading}

        </div>

      ) : error ? (

        <div className="rewear-edit-state">

          <p role="alert">

            {t[error]}

          </p>

          <button
            type="button"
            className="rewear-edit-save"
            onClick={() =>
              setRetry(previous => previous + 1)
            }
          >

            {t.retry}

          </button>

        </div>

      ) : (

        <form
          className="rewear-edit-form"
          onSubmit={handleUpdate}
        >


          {/* PROFILE PHOTOGRAPH */}

          <section className="rewear-edit-photo-section">

            <div className="rewear-edit-avatar">

              <span>{initials}</span>

              {profilePicture && !photoFailed && (

                <img
                  src={profilePicture}
                  alt={t.photoAlt}
                  onError={() =>
                    setPhotoFailed(true)
                  }
                />

              )}

            </div>

            <h2>{t.photo}</h2>


            <input

              ref={fileInput}

              type="file"

              accept="image/jpeg,image/png,image/webp"

              onChange={handlePhotoUpload}

              disabled={busy}

              hidden

            />


            <button

              type="button"

              className="rewear-edit-upload"

              disabled={busy}

              onClick={() =>
                fileInput.current?.click()
              }

            >

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >

                <path d="M3 7h4l2-3h6l2 3h4v13H3z" />

                <circle cx="12" cy="13" r="4" />

              </svg>


              {processingPhoto

                ? t.photoProcessing

                : profilePicture

                  ? t.change

                  : t.upload}

            </button>


            <small className="rewear-edit-help">

              {t.photoHelp}

            </small>


            {profilePicture && (

              <button
                type="button"
                className="rewear-edit-remove"
                onClick={handleRemovePhoto}
                disabled={busy}
              >

                {t.remove}

              </button>

            )}


            {photoMessage && (

              <p
                className="rewear-edit-photo-message"
                role="status"
              >

                {t[photoMessage]}

              </p>

            )}

          </section>


          {/* FULL NAME */}

          <label htmlFor="edit-profile-name">

            {t.name}

          </label>

          <input

            id="edit-profile-name"

            type="text"

            value={name}

            autoComplete="name"

            maxLength={120}

            dir="auto"

            onChange={event =>
              setName(event.target.value)
            }

            disabled={busy}

            required

          />


          {/* BIOGRAPHY */}

          <label htmlFor="edit-profile-bio">

            {t.bio}

          </label>

          <textarea

            id="edit-profile-bio"

            value={bio}

            placeholder={t.bioPlaceholder}

            rows={5}

            maxLength={1000}

            dir="auto"

            onChange={event =>
              setBio(event.target.value)
            }

            disabled={busy}

          />

          <small
            className="rewear-edit-character-count"
            dir="ltr"
          >

            {bio.length} / 1000

          </small>


          {/* ERROR MESSAGE */}

          {saveError && (

            <p
              className="rewear-edit-error"
              role="alert"
            >

              {t[saveError] || t.saveError}

            </p>

          )}


          {/* SAVE AND CANCEL */}

          <div className="rewear-edit-actions">

            <button

              type="submit"

              className="rewear-edit-save"

              disabled={busy}

            >

              {saving ? t.saving : t.save}

            </button>


            <button

              type="button"

              className="rewear-edit-cancel"

              disabled={busy}

              onClick={() =>
                navigate("/profile")
              }

            >

              {t.cancel}

            </button>

          </div>

        </form>

      )}

    </main>

  );

}

export default EditProfile;
