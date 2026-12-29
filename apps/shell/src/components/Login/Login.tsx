import React, {useState} from 'react';
import {Button, Field, inputClass} from "@preschool/ui";
import AuthLayout from "../AuthLayout";
import {Link, useNavigate} from "react-router-dom";
import {getCurrentUser, login, setUserData} from "@preschool/auth";
import {useAppDispatch} from "../../store/hooks.ts";
import {hideGlobalLoader, showGlobalLoader} from "../../slices/loaderSlice.ts";
import {t} from "../../translations.ts";

const getLoginError = (error: unknown) =>
  (error as { response?: { status?: number } }).response?.status === 401
    ? t("Invalid email or password.")
    : t("Could not log in. Please try again later.");

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');

    dispatch(showGlobalLoader());
    try {
      await login(email, password);
      const user = getCurrentUser();
      if (!user) throw new Error("The server returned an invalid token");

      dispatch(setUserData(user));

      navigate("/dashboard");
    } catch (error) {
      setErrorMessage(getLoginError(error));
    } finally {
      dispatch(hideGlobalLoader());
    }
  };

  return (
    <AuthLayout title={t("Nice to see you again!")}>
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Field id="email" label={t("Email")}>
          <input
            type="text"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Field id="password" label={t("Password")}>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        {errorMessage && (
          <p role="alert" className="rounded-xl bg-preschoolDangerTint px-3 py-2.5 text-sm font-semibold text-preschoolDanger">
            {errorMessage}
          </p>
        )}
        <Button type="submit" className="mt-2">{t("Log In")}</Button>
        <p className="text-center text-sm text-preschoolMuted">
          {t("Don't have an account?")}{" "}
          <Link to="/register" className="font-bold text-preschoolDeep hover:underline">{t("Register me")}</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
