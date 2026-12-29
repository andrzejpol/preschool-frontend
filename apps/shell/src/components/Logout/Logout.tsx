import {useEffect} from "react";
import {useNavigate} from "react-router-dom";
import {clearUserData, logout} from "@preschool/auth";
import {useAppDispatch} from "../../store/hooks.ts";
import {t} from "../../translations.ts";

const Logout = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    logout();
    dispatch(clearUserData());
    navigate("/login");
  }, [dispatch, navigate]);

  return <p>{t("Logging out...")}</p>;
};

export default Logout;
