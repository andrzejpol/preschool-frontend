import React, {useState} from 'react';
import {Button, Field, inputClass} from "@preschool/ui";
import AuthLayout from "../AuthLayout";
import {Link, useNavigate} from "react-router-dom";
import {login, setUserData} from "@preschool/auth";
import {useAppDispatch} from "../../store/hooks.ts";
import {hideGlobalLoader, showGlobalLoader} from "../../slices/loaderSlice.ts";
import {jwtDecode} from "jwt-decode";

type TokenPayload = {
  Id: string;
  FirstName: string;
  Role: string;
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    dispatch(showGlobalLoader());
    try {
      const response = await login(email, password);
      const {Id, FirstName, Role} = jwtDecode<TokenPayload>(response.token);

      dispatch(setUserData({userId: Id, userFirstName: FirstName, userRole: Role}));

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
