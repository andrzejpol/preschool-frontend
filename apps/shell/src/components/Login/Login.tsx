import React, {useState} from 'react';
import {Button, Field, inputClass} from "@preschool/ui";
import AuthLayout from "../AuthLayout";
import {Link, useNavigate} from "react-router-dom";
import {getCurrentUser, login, setUserData} from "@preschool/auth";
import {useAppDispatch} from "../../store/hooks.ts";
import {hideGlobalLoader, showGlobalLoader} from "../../slices/loaderSlice.ts";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    dispatch(showGlobalLoader());
    try {
      await login(email, password);
      const user = getCurrentUser();
      if (!user) throw new Error("The server returned an invalid token");

      dispatch(setUserData(user));

      navigate("/dashboard");
    } catch (error) {
      console.log("Błąd logowania", error);
    } finally {
      dispatch(hideGlobalLoader());
    }
  };

  return (
    <AuthLayout title="Nice to see you again!">
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Field id="email" label="Email">
          <input
            type="text"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Field id="password" label="Password">
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
        <Button type="submit" className="mt-2">Log In</Button>
        <p className="text-center text-sm text-preschoolMuted">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-bold text-preschoolDeep hover:underline">Register me</Link>
        </p>
      </form>
    </AuthLayout>
  );
};

export default Login;
