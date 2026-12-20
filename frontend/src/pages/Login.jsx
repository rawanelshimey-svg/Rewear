import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API_BASE as REWEAR_API_BASE } from "../api/apiConfig";
import { useLanguage } from "../components/context/LanguageContext";
import { translations } from "../assets/data/translations";
import NavIcon from "../components/NavIcon";

function Login() {
  const { language } = useLanguage();
  const t = translations[language];
  const isArabic = language === "ar";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const location = useLocation();

  const [message, setMessage] = useState(
    location.state?.registered
      ? (
        isArabic
          ? "تم إنشاء حسابك. يرجى تسجيل الدخول."
          : "Your account is ready. Please log in."
      )
      : ""
  );
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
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

      const data = await response.json();

      if (
        response.ok &&
        typeof data.token === "string" &&
        data.token &&
        data.user
      ) {

        localStorage.setItem(
          "token",
          data.token
        );

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        navigate("/", { replace: true });

      } else {

        setMessage(
          data.message ||
          (isArabic
            ? "تعذر تسجيل الدخول."
            : "Login failed.")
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
          REWEAR / 02
        </span>

        <h2>{t.brandStatement}</h2>

        <p>
          {isArabic
            ? "رحلتك مستمرة."
            : "Your journey continues."}
        </p>

        <NavIcon name="passport" />

      </div>

      <div className="auth-container">

        <p className="editorial-eyebrow">
          {isArabic
            ? "أهلاً بعودتك"
            : "THE JOURNEY CONTINUES"}
        </p>

        <h1>{t.welcomeBack}</h1>

        <form onSubmit={handleLogin}>

          <label htmlFor="login-email">
            {t.email}
          </label>

          <input
            id="login-email"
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

          <label htmlFor="login-password">
            {t.password}
          </label>

          <input
            id="login-password"
            type="password"
            placeholder={t.password}
            value={password}
            autoComplete="current-password"
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? t.loading : t.login}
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
          {t.dontHaveAccount}{" "}
          <Link to="/register">
            {t.register}
          </Link>
        </p>

      </div>

    </main>
  );
}

export default Login;
