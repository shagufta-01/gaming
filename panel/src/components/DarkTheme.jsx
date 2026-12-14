import { useEffect, useState } from "react";
import { MdOutlineLightMode, MdOutlineDarkMode } from "react-icons/md";

const DarkTheme = () => {
    const initialTheme = localStorage.getItem("theme") || "light-theme";
    const [theme, setTheme] = useState(initialTheme);

    const ToggleTheme = () => {
        const newTheme = theme === "dark-theme" ? "light-theme" : "dark-theme";
        setTheme(newTheme);
    };

    useEffect(() => {
        document.body.className = theme;
        localStorage.setItem("theme", theme);
    }, [theme]);

    return (
        <div className="dark_light_btn_main">
            <button
                onClick={ToggleTheme}
                className={`dark_light_theme_btn ${theme === "dark-theme" ? "dark" : "light"}`}
            >
                {theme === "dark-theme" ? <MdOutlineLightMode title="Light Mode" className="icon" /> : <MdOutlineDarkMode title="Dark Mode" className="icon" />}
            </button>
        </div>
    );
};

export default DarkTheme;
