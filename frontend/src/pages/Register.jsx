import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import { useLanguage } from "../components/context/LanguageContext";
import { translations } from "../assets/data/translations";
import NavIcon from "../components/NavIcon";

function Register() {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${REWEAR_API_BASE}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {

        try {
          const loginResponse = await fetch(
            `${REWEAR_API_BASE}/auth/login`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                email,
                password
              })
            }
          );

          const session = await loginResponse.json();

          if (
            !loginResponse.ok ||
            typeof session.token !== "string" ||
            !session.token ||
            !session.user
          ) {
            throw new Error("Automatic login failed");
          }

          localStorage.setItem(
            "user",
            JSON.stringify(session.user)
          );

          localStorage.setItem(
            "token",
            session.token
          );

          navigate("/", { replace: true });

        } catch {
          navigate("/login", {
            replace: true,
            state: { registered: true }
          });
        }

      } else {

        setMessage(
          data.message ||
          (isArabic
            ? "تعذر إنشاء الحساب."
            : "Registration failed.")
        );

      }

    } catch (error) {

      setMessage(t.serverError);

    } finally {

      setLoading(false);

    }
  };

  return (
    <main className="auth-page">

      <div className="auth-editorial-panel">

        <span className="editorial-eyebrow">
          REWEAR / 01
        </span>

        <h2>{t.brandStatement}</h2>

        <p>
          {isArabic
            ? "ابدأ فصلاً جديداً في عالم الموضة."
            : "Begin a new chapter in fashion."}
        </p>

        <NavIcon name="passport" />

      </div>

      <div className="auth-container">

        <p className="editorial-eyebrow">
          {isArabic
            ? "ابدأ رحلتك"
            : "BEGIN YOUR JOURNEY"}
        </p>

        <h1>{t.createAccount}</h1>

        <form onSubmit={handleRegister}>

          <label htmlFor="register-name">
            {t.fullName}
          </label>

          <input
            id="register-name"
            type="text"
            placeholder={t.fullName}
            value={name}
            autoComplete="name"
            onChange={(event) =>
              setName(event.target.value)
            }
            required
          />

          <label htmlFor="register-email">
            {t.email}
          </label>

          <input
            id="register-email"
            type="email"
            placeholder={t.email}
            value={email}
            autoComplete="email"
            dir="ltr"
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label htmlFor="register-password">
            {t.password}
          </label>

          <input
            id="register-password"
            type="password"
            placeholder={t.password}
            value={password}
            autoComplete="new-password"
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? t.loading : t.register}
          </button>

        </form>

        {message && (
          <p
            className="auth-message"
            role="status"
          >
            {message}
          </p>
        )}

        <p>
          {t.alreadyHaveAccount}{" "}
          <Link to="/login">
            {t.login}
          </Link>
        </p>

      </div>

    </main>
  );
}

export default Register;
