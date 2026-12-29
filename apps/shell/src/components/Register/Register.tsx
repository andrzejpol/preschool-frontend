import React, {useState} from 'react';
import {Button, Field, inputClass} from "@preschool/ui";
import AuthLayout from "../AuthLayout";
import {Link, useNavigate} from "react-router-dom";
import {register} from "@preschool/auth";
import {toast} from "react-toastify";
import {t} from "../../translations.ts";

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const user = {firstName, lastName, email, password};

    try {
      await register(user);
      toast.success(t("User registered successfully!"));
      navigate("/login");
    } catch (error) {
      console.log(error);
      toast.error(t("Failed to register user."));
    }
  };

  return (
    <AuthLayout title={t("Create your account")}>
      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <Field id="email" label={t("Email")}>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Field id="firstName" label={t("First name")}>
          <input
            type="text"
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Field id="lastName" label={t("Last name")}>
          <input
            type="text"
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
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
        <Field id="confirmPassword" label={t("Confirm password")}>
          <input
            type="password"
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Button type="submit" className="mt-2">{t("Register")}</Button>
        <p className="text-center text-sm text-preschoolMuted">
          {t("Have an account?")}{" "}
          <Link to="/login" className="font-bold text-preschoolDeep hover:underline">{t("Login")}</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Register;
