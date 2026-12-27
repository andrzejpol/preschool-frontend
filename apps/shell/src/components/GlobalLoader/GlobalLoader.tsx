import {useAppSelector} from "../../store/hooks.ts";
import './GlobalLoaderStyle.css';

const GlobalLoader = () => {
  const globalLoader = useAppSelector((state) => state.loaders.globalLoader);

  if (!globalLoader) return null;

  return (
    <div className="loader-overlay">
      <div className="spinner"></div>
    </div>
  );
};

export default GlobalLoader;
